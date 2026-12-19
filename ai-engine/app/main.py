import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
# from app.services.ollama_service import OllamaService
# from app.services.rag_service import RAGService

import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from app.services.question_manager import QuestionManager
from app.services.ollama_service import OllamaService
from app.services.hybrid_scorer import HybridScorer
from app.services.rag_service import RAGService

app = FastAPI(title="InterviBot AI Engine")

# Initialize Services
questions = QuestionManager()
ai = OllamaService()
scorer = HybridScorer()
rag = RAGService()

# Seed RAG Database on startup
TECHNICAL_JSON = os.path.join(os.path.dirname(__file__), '..', 'data', 'questions', 'technical.json')
rag.add_questions_from_json(TECHNICAL_JSON)

@app.middleware("http")
async def log_requests(request, call_next):
    logger.info(f"Incoming request: {request.method} {request.url}")
    response = await call_next(request)
    logger.info(f"Response status: {response.status_code}")
    return response

# pydantic models
class SkillsRequest(BaseModel):
    languages: List[str]
    skills: List[str]

class QuestionRequest(BaseModel):
    interview_id: str
    role: str
    languages: Optional[List[str]] = []
    skills: Optional[List[str]] = []
    history: Optional[List[dict]] = []
    exclude_ids: Optional[List[str]] = []
    previous_context: Optional[str] = None

# Global session tracker (Simple in-memory for local use)
session_scores = {}
session_results = {}
pending_followups = {} # interview_id -> followup_question_text

class AnswerRequest(BaseModel):
    question_id: Optional[str] = None
    question_text: str
    user_answer: str
    role: str
    interview_id: Optional[str] = None
    history: Optional[List[dict]] = []

@app.get("/")
def read_root():
    return {"status": "AI Engine Online 🧠 agent_mode=True"}

@app.post("/ai/select-job-role")
def select_job_role(req: SkillsRequest):
    logger.info(f"Analyzing skills for role recommendations: {req.skills}, {req.languages}")
    
    # 🎯 Real Role-to-Skill Weight Mapping
    role_weights = {
        "fullstack": {
            "title": "Full Stack Developer",
            "required": ["React.js", "Node.js", "MongoDB", "TypeScript", "PostgreSQL"],
            "optional": ["Next.js", "Docker", "REST APIs", "SQL"],
            "threshold": 0.4
        },
        "backend": {
            "title": "Backend Engineer",
            "required": ["Python", "Node.js", "Go", "PostgreSQL", "MongoDB", "SQL"],
            "optional": ["Docker", "Kubernetes", "Redis", "Django", "Spring Boot"],
            "threshold": 0.3
        },
        "frontend": {
            "title": "Frontend Architect",
            "required": ["React.js", "TypeScript", "Tailwind CSS", "JavaScript"],
            "optional": ["Next.js", "Redux", "GraphQL", "Three.js"],
            "threshold": 0.3
        },
        "ml_engineer": {
            "title": "Machine Learning Engineer",
            "required": ["Python", "Machine Learning", "Mathematics", "PyTorch", "TensorFlow"],
            "optional": ["Data Structures", "Pandas", "Scikit-Learn"],
            "threshold": 0.3
        },
        "devops": {
            "title": "DevOps & SRE Engineer",
            "required": ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD"],
            "optional": ["Bash", "Prometheus", "Linux"],
            "threshold": 0.3
        }
    }

    all_user_inputs = set(req.skills + req.languages)
    recommended_roles = []

    for role_id, config in role_weights.items():
        matched_required = [s for s in config['required'] if s in all_user_inputs]
        matched_optional = [s for s in config['optional'] if s in all_user_inputs]
        
        # Calculate Match Score
        # Weight required skills higher (0.8) than optional (0.2)
        score_req = (len(matched_required) / len(config['required'])) * 80 if config['required'] else 0
        score_opt = (len(matched_optional) / len(config['optional'])) * 20 if config['optional'] else 0
        
        final_match = round(min(99, score_req + score_opt))
        
        # If it's a decent match, include it
        if final_match > 15:
            recommended_roles.append({
                "id": role_id,
                "title": config['title'],
                "match": final_match
            })

    # Sort by match percentage
    recommended_roles.sort(key=lambda x: x['match'], reverse=True)
    
    # Default fallback if no match found
    if not recommended_roles:
        recommended_roles = [{"id": "general", "title": "Software Engineer (General)", "match": 60}]

    return {"roles": recommended_roles[:5]}

@app.post("/ai/get-question")
def get_question(req: QuestionRequest):
    logger.info(f"--- GET QUESTION START (ID: {req.interview_id}) ---")
    
    # 1. Check for Pending Follow-up FIRST
    if req.interview_id in pending_followups:
        followup_text = pending_followups.pop(req.interview_id)
        logger.info(f"Injecting AI-Generated Follow-up for session {req.interview_id}")
        return {
            "id": "followup",
            "text": followup_text,
            "raw_question": followup_text,
            "difficulty": "Dynamic",
            "iq_level": "Adaptive"
        }

    # Calculate Adaptive Difficulty based on previous performance
    scores = session_scores.get(req.interview_id, [])
    avg_score = sum(scores) / len(scores) if scores else 70 # Default to Medium
    
    target_difficulty = "Medium"
    if avg_score > 80: target_difficulty = "Hard"
    elif avg_score < 40: target_difficulty = "Easy"
    
    logger.info(f"IQ Stats: Sessions={len(scores)}, Avg={avg_score}, Target={target_difficulty}")

    # 🧠 Full-Fledged AI: RAG Retrieval with Deduplication
    user_context = ""
    if req.history:
        user_context = " ".join([m.get('content', '') for m in req.history[-3:] if m.get('role') == 'user'])
    
    # Get already asked IDs for this session (merge local history + backend provided IDs)
    local_asked_ids = questions.interview_history.get(req.interview_id, [])
    asked_ids = list(set(local_asked_ids + req.exclude_ids))
    if req.interview_id:
        questions.interview_history[req.interview_id] = asked_ids
    logger.info(f"Deduplication IDs for session {req.interview_id}: {asked_ids}")
    
    # Try Neural RAG first (now with exclusion and language filtering)
    question_data = rag.retrieve_relevant(req.role, user_context, target_difficulty, exclude_ids=asked_ids, target_languages=req.languages)
    
    if not question_data:
        logger.info("RAG retrieval yielded no specific results, falling back to randomized selection.")
        question_data = questions.get_next_question(req.role, target_difficulty, req.interview_id, target_languages=req.languages)
    else:
        logger.info(f"RAG Selector picked ID: {question_data['id']} ({question_data.get('language')})")
        # Ensure it's recorded to prevent repetition
        if req.interview_id:
            if req.interview_id not in questions.interview_history:
                questions.interview_history[req.interview_id] = []
            if question_data['id'] not in questions.interview_history[req.interview_id]:
                questions.interview_history[req.interview_id].append(question_data['id'])
    
    final_q_id = question_data.get('id', 'unknown')
    current_q_lang = question_data.get('language', 'General')

    # 🌟 ChatGPT-style Natural Prefix Generation
    last_answer = ""
    if req.history:
        user_msgs = [m for m in req.history if m.get('role') == 'user']
        if user_msgs:
            last_answer = user_msgs[-1].get('content', '')

    prefix = ""
    if last_answer:
        # Check if we are switching languages to add a transition
        prev_q_lang = "General"
        session_history = questions.interview_history.get(req.interview_id, [])
        if len(session_history) > 1:
            prev_q_id = session_history[-2] 
            prev_q = questions.get_question_by_id(prev_q_id)
            if prev_q: prev_q_lang = prev_q.get('language', 'General')
        
        # Get correctness tier of last answer
        last_tier = "CORRECT"
        if req.interview_id in session_results and session_results[req.interview_id]:
            last_tier = session_results[req.interview_id][-1].get('tier', 'CORRECT')
        
        if current_q_lang != prev_q_lang and current_q_lang != "General":
            if last_tier == "WRONG":
                prefix = f"I see. Let's move forward and shift gear to your {current_q_lang} expertise... "
            elif last_tier == "PARTIAL":
                prefix = f"That makes sense, though there's more to it. Shifting gear to your {current_q_lang} expertise... "
            else:
                prefix = f"That's a solid explanation. Now, shifting gear to your {current_q_lang} expertise... "
        else:
            prefix = ai.generate_conversational_prefix(last_answer, req.role, tier=last_tier)
    
    # Fallback prefixes 
    if not prefix:
        subject = current_q_lang if current_q_lang != "General" else (req.skills[0] if req.skills else "your experience")
        prefix = f"Interesting perspective. Considering {subject}, "

    full_text = prefix + " " + question_data['text']
    
    logger.info(f"Returning Question ID: {final_q_id}")
    return {
        "id": final_q_id,
        "text": full_text,
        "raw_question": question_data['text'],
        "difficulty": question_data['difficulty'],
        "iq_level": target_difficulty
    }

@app.post("/ai/evaluate-answer")
def evaluate_answer(req: AnswerRequest):
    logger.info(f"--- EVALUATION START (ID: {req.interview_id}) ---")
    
    # 1. EVALUATE Technical Depth
    result = ai.evaluate_answer(req.question_text, req.user_answer, req.role, req.history)
    
    # Fallback to Neural if Ollama fails
    if not result:
        logger.warning(f"Ollama comparison failed for session {req.interview_id}. Using Neural Scorer.")
        # ... (keeping existing neural scorer logic but wrapped for brevity)
        question_data = questions.get_question_by_id(req.question_id) or questions.get_question_by_text(req.question_text)
        model_answer = question_data.get('model_answer', "") if question_data else ""
        keywords = question_data.get('keywords', []) if question_data else []
        hybrid_result = scorer.grade_answer(req.user_answer, model_answer, keywords)
        
        result = {
            "score": int(hybrid_result['score']),
            "tier": hybrid_result['tier'],
            "feedback": hybrid_result['feedback'],
            "advice": "Review documentation."
        }

    # 2. AGENTIC DECISION: Should we follow up?
    if result['tier'] != 'WRONG' and req.interview_id:
        decision = ai.check_if_followup_needed(req.question_text, req.user_answer, req.history)
        if decision.get('decision') == 'FOLLOWUP' and decision.get('followup_question'):
            pending_followups[req.interview_id] = decision['followup_question']
            logger.info(f"Decision: FOLLOWUP for session {req.interview_id}")
            result['conversational_feedback'] = f"{result['feedback']} Wait, before we move on..."
        else:
            logger.info(f"Decision: MOVE_ON for session {req.interview_id}")
            result['conversational_feedback'] = result['feedback']

    # 3. Handle WRONG or missing conversational feedback
    if 'conversational_feedback' not in result:
        result['conversational_feedback'] = result['feedback']

    # Store score and evaluation details
    if req.interview_id:
        if req.interview_id not in session_scores:
            session_scores[req.interview_id] = []
        session_scores[req.interview_id].append(result.get('score', 0))
        
        if req.interview_id not in session_results:
            session_results[req.interview_id] = []
        session_results[req.interview_id].append(result)

    return result

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=5000)
