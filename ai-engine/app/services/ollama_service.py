import ollama

class OllamaService:
    def __init__(self, model="llama3.1:8b"):
        self.model = model

    def generate_response(self, prompt, history=None):
        try:
            messages = []
            if history:
                # Format history for Ollama: [{"role": "user", "content": "msg"}, ...]
                messages.extend(history)
            
            messages.append({'role': 'user', 'content': prompt})
            
            response = ollama.chat(model=self.model, messages=messages)
            return response['message']['content']
        except Exception as e:
            print(f"Error calling Ollama: {e}")
            return None

    def generate_conversational_prefix(self, previous_answer, role, tier="CORRECT"):
        """Generates a ChatGPT-like natural transition based on the user's last answer and its correctness tier."""
        prompt = f"""
        Act as a Senior Principal Architect interviewing a candidate for a {role} position.
        The candidate just said: "{previous_answer}"
        
        This answer was evaluated as: {tier} (options: CORRECT, PARTIAL, WRONG).
        
        Provide a very short, conversational bridge to the next topic. 
        - If tier is CORRECT: Acknowledge their good explanation briefly.
        - If tier is PARTIAL: Acknowledge their effort but note there is room for improvement.
        - If tier is WRONG: Be encouraging/professional but acknowledge the misunderstanding and guide the transition.
        
        DO NOT say "Moving on to the next question". Just make the transition natural.
        MAX 15 words.
        
        Return ONLY the transition text.
        """
        return self.generate_response(prompt) or ("I see your point there. Building on that," if tier != "WRONG" else "I see. Let's move forward to the next topic,")


    def check_if_followup_needed(self, question, answer, history=None):
        """Asks the AI if the answer warrants a follow-up or if we should move to a new topic."""
        prompt = f"""
        You are a technical interviewer. 
        Question: {question}
        Answer: {answer}
        
        Is this answer complete enough to move to an entirely new technical topic, or should you ask a follow-up question to dig deeper into their reasoning?
        
        Rules:
        - If the answer is vague but suggests they know *something*, follow-up.
        - If the answer is perfect, move to next.
        - If the answer is "I don't know", move to next.
        
        Return ONLY a JSON object:
        {{ "decision": "FOLLOWUP" | "MOVE_ON", "reason": "short explanation", "followup_question": "optional question text if FOLLOWUP" }}
        """
        raw = self.generate_response(prompt, history)
        try:
            # Clean response
            clean = raw.strip()
            if "```json" in clean: clean = clean.split("```json")[1].split("```")[0].strip()
            elif "```" in clean: clean = clean.split("```")[1].split("```")[0].strip()
            import json
            return json.loads(clean)
        except:
            return {"decision": "MOVE_ON", "reason": "Default fallback"}

    def evaluate_answer(self, question, answer, role, history=None):
        prompt = f"""
        You are a Supportive Technical Architect and Mentor. You are evaluating a candidate for a {role} position.
        
        Question: {question}
        User Answer: {answer}
        
        Evaluation Philosophy:
        - You are an "Understanding Bot": Prioritize the user's conceptual grasp over technical jargon.
        - Relatable Explanations: If they explain the idea in plain English that a non-technical person could understand, reward them highly.
        - Knowledge over Keywords: Do not penalize for missing specific keywords if the underlying mechanic is correctly described.
        - Partial is Success: If they get the core "why" right but miss the "how" (or vice-versa), they should still pass with a PARTIAL or low CORRECT.
        
        Criteria:
        1. Core Concept: Does the user understand the fundamental principle? (70% weight)
        2. Relatability: Is the answer easy to understand and well-communicated? (30% weight)
        3. Professionalism: Standard professional tone (No toxicity/gibberish = Pass).
        
        Scoring Guidelines:
        - 0-30: WRONG. Completely irrelevant or incorrect.
        - 31-60: PARTIAL. Shows some relatable understanding but is very brief or slightly off on the core concept.
        - 61-100: CORRECT. Explains the core concept well using relatable language or basic technical terms.
        
        Return ONLY a valid JSON object.
        Format: {{ "score": int, "tier": "WRONG"|"PARTIAL"|"CORRECT", "feedback": "Supportive mentor feedback praising their relatable explanation", "advice": "Brief friendly pointer for more depth" }}
        """
        raw_response = self.generate_response(prompt, history)
        if not raw_response:
            return None
            
        try:
            clean_json = raw_response.strip()
            if "```json" in clean_json:
                clean_json = clean_json.split("```json")[1].split("```")[0].strip()
            elif "```" in clean_json:
                clean_json = clean_json.split("```")[1].split("```")[0].strip()
                
            import json
            return json.loads(clean_json)
        except Exception as e:
            print(f"Failed to parse AI JSON: {e}")
            return None
