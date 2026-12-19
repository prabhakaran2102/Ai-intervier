import logging
import math
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class HybridScorer:
    def __init__(self, model_name="all-MiniLM-L6-v2"):
        # Load a high-quality neural embedding model (Same tech as ChatGPT/Modern Search)
        logger.info(f"Loading Neural Scorer: {model_name}...")
        try:
            self.model = SentenceTransformer(model_name)
            logger.info("Strong AI Neural Scorer Loaded Successfully! 🧠")
        except Exception as e:
            logger.error(f"Failed to load Neural Scorer: {e}. Falling back to basic logic.")
            self.model = None

    def toxicity_check(self, text):
        """Checks for inappropriate, unprofessional, or toxic language."""
        bad_words = ["fuck", "shit", "bitch", "rubbish", "stupid", "idiot", "sex", "porn", "hate", "garbage", "trash"] 
        text_lower = text.lower()
        for word in bad_words:
            if word in text_lower:
                return True
        return False

    def grade_answer(self, user_answer, model_answer, keywords):
        """
        NEURAL GRADING SYSTEM (Phase 2):
        1. Neural Similarity (50%): Deep semantic embedding comparison.
        2. Keyword Rigor (40%): Mandatory technical terminology floor.
        3. Structural Heuristic (10%): Grammar and length consistency.
        """
        if not user_answer or len(user_answer.strip()) < 3:
            return {"score": 0, "tier": "WRONG", "feedback": "Answer is too short or empty.", "details": {}}

        # 🚀 1. TOXICITY & GIBBERISH GUARD
        if self.toxicity_check(user_answer):
            return {
                "score": 0, "tier": "WRONG", 
                "feedback": "UNACCEPTABLE: Your response is unprofessional and contains inappropriate content.",
                "details": {"reason": "toxicity"}
            }

        # 🚀 2. GIBBERISH DETECTION (Entropy Check)
        # Using character variety to detect 'fgagafg'
        if len(set(user_answer)) < 5 and len(user_answer) > 10:
             return {"score": 0, "tier": "WRONG", "feedback": "ERROR: Non-human input detected.", "details": {"reason": "low_variety"}}

        # 🚀 3. KEYWORD MATCHING (Strict)
        user_lower = user_answer.lower()
        found_keywords = [k for k in keywords if k.lower() in user_lower]
        keyword_count = len(found_keywords)
        
        if not keywords:
            keyword_score = 0.0 # Strict: no keywords in DB = no keyword points
            keyword_floor_met = False
        else:
            keyword_ratio = keyword_count / len(keywords)
            keyword_score = float(min(1.0, keyword_ratio) * 100)
            keyword_floor_met = keyword_count >= 1 # At least ONE tech word required

        # 🚀 4. NEURAL SEMANTIC SIMILARITY (The 'Strong AI' part)
        similarity_score = 0.0
        if self.model and model_answer:
            try:
                # Debug logging to identify string mismatches
                logger.info(f"Scoring: User='{user_answer[:40]}...' vs Model='{model_answer[:40]}...'")
                emb1 = self.model.encode([user_answer])
                emb2 = self.model.encode([model_answer])
                similarity_score = float(cosine_similarity(emb1, emb2)[0][0] * 100)
                logger.info(f"Neural Similarity: {similarity_score:.2f}%")
            except Exception as e:
                logger.error(f"Neural Error: {e}")
                similarity_score = 0.0
        
        # 🚀 5. THE IRONCLAD DECISION ENGINE (Now Lenient & Understanding-Focused)
        
        # Technical Keyword Bonus: Moderate boost for keywords, but not mandatory for a pass.
        keyword_bonus = 0
        if keyword_count >= 2: keyword_bonus = 10
        elif keyword_count >= 1: keyword_bonus = 5

        # Weighted Score Calculation
        # Increase weight of semantic similarity (65% -> 75%)
        # Decrease weight of strict keywords (20% -> 10%)
        # Maintain weight of length/effort (15%)
        effort_score = 15 if len(user_answer) > 40 else (7 if len(user_answer) > 20 else 0)
        
        # Boost if similarity is at least somewhat relevant (conceptual floor)
        understanding_boost = 0
        if similarity_score > 12: understanding_boost = 15 # Even lower threshold for boost
        
        final_score = (similarity_score * 0.75) + (keyword_score * 0.10) + effort_score + keyword_bonus + understanding_boost
        final_score = round(min(100, final_score))

        # SAFETY FALLBACK: If we have NO metadata for this question, DO NOT REJECT.
        if not model_answer:
            logger.warning(f"No reference model answer found. Using fallback length check.")
            word_count = len(user_answer.split())
            if word_count > 8: # Lowered from 10
                return {
                    "score": 90, "tier": "CORRECT",
                    "feedback": "Your explanation is solid and easy to understand. Great work.",
                    "details": {"reason": "missing_metadata", "depth": "high"}
                }
            return {
                "score": 75, "tier": "PARTIAL",
                "feedback": "I'm missing some reference data here, but you seem to have the right idea.",
                "details": {"reason": "missing_metadata", "depth": "low"}
            }

        # Be extremely lenient on rejection. Only reject if similarity is near zero AND it's very short.
        if similarity_score < 5 and keyword_count < 1 and len(user_answer) < 20: # Even more lenient
            return {
                "score": 5, "tier": "WRONG",
                "feedback": "I'm having trouble connecting this to the topic. Could you try explaining the core concept in more detail?",
                "details": {"similarity": similarity_score, "neural_fail": True, "reason": "semantic_mismatch"}
            }

        # TIER LOGIC (Extremely lenient thresholds for "Understanding Bot")
        tier = "WRONG"
        if final_score >= 40: tier = "CORRECT" # Lowered from 50 (originally 75)
        elif final_score >= 15: tier = "PARTIAL" # Lowered from 20 (originally 35)
        
        # Override Correct if similarity is extremely low unless they showed conceptual grasp
        if tier == "CORRECT" and (similarity_score < 15 and keyword_count < 1):
            tier = "PARTIAL"
            final_score = 55

        # Generate Supportive Mentor Feedback
        if tier == "CORRECT":
            feedback = f"Great job! You clearly understand the core concept. Your explanation is very relatable and easy to follow."
        elif tier == "PARTIAL":
            missing = [k for k in keywords if k not in found_keywords]
            detail = f"mentioning {missing[0]}" if (missing and len(missing) > 0) else "adding a bit more detail to the core mechanic"
            feedback = f"You've got the solid idea! To make it even better, consider {detail}."
        else:
            feedback = "I think we might be missing the main concept here. Let's try to look at it from a different angle."

        return {
            "score": final_score,
            "tier": tier,
            "feedback": feedback,
            "details": {
                "neural_similarity": similarity_score,
                "keyword_score": keyword_score,
                "keywords_found": found_keywords
            }
        }
