import json
import random
import os

class QuestionManager:
    def __init__(self):
        # Path to the questions database
        self.questions_file = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'questions', 'technical.json')
        self.questions_data = self._load_questions()
        self.interview_history = {} # interview_id -> list of asked question IDs
    
    def _load_questions(self):
        try:
            if os.path.exists(self.questions_file):
                with open(self.questions_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return []
        except Exception as e:
            print(f"Error loading questions: {e}")
            return []

    def get_next_question(self, role, difficulty="Medium", interview_id=None, target_languages=None):
        # 1. Deduplication: Exclude already asked questions for this session
        asked_ids = set(self.interview_history.get(interview_id, []))
        
        # 2. Filter questions by EXACT role match
        role_questions = [q for q in self.questions_data if q.get('role') == role]
        
        # 3. Strategy: Balanced Language Distribution
        # If multiple languages are selected, we try to alternate or pick from the one less covered
        pool = []
        if target_languages and len(target_languages) > 0:
            # Count how many we've asked for each language in this session
            history_qs = [self.get_question_by_id(qid) for qid in asked_ids]
            lang_counts = {lang.lower(): 0 for lang in target_languages}
            for q in history_qs:
                if q and q.get('language') in lang_counts:
                    lang_counts[q['language'].lower()] += 1
            
            # Find candidate language(s) with minimum count
            min_count = min(lang_counts.values())
            candidate_langs = [l for l, c in lang_counts.items() if c == min_count]
            
            # Filter role questions for these candidate languages
            available_role_qs = [q for q in role_questions if q.get('id') not in asked_ids]
            pool = [q for q in available_role_qs if q.get('language', '').lower() in candidate_langs]
            
            # If no role-specific language questions, broaden to any language question not asked
            if not pool:
                pool = [q for q in self.questions_data if q.get('id') not in asked_ids and q.get('language', '').lower() in candidate_langs]

        # 4. Fallback: Standard role-based pool
        if not pool:
            available_role_questions = [q for q in role_questions if q.get('id') not in asked_ids]
            diff_questions = [q for q in available_role_questions if q.get('difficulty') == difficulty]
            pool = diff_questions if diff_questions else available_role_questions

        # 5. Final Fallback: General pool
        if not pool:
            pool = [q for q in self.questions_data if q.get('id') not in asked_ids]
            
            if not pool: 
                print(f"CRITICAL: Session {interview_id} exhausted ALL {len(self.questions_data)} questions. Resetting history.")
                self.interview_history[interview_id] = []
                pool = self.questions_data 

        print(f"Session {interview_id} pool size: {len(pool)} | Asked: {len(asked_ids)}")

        # Return a random selection from the list
        selected = random.choice(pool)
        
        # Record into history immediately
        if interview_id:
            if interview_id not in self.interview_history:
                self.interview_history[interview_id] = []
            if selected.get('id') not in self.interview_history[interview_id]:
                self.interview_history[interview_id].append(selected.get('id'))

        return {
            "id": selected.get('id'),
            "text": selected.get('text'),
            "difficulty": selected.get('difficulty', 'Medium'),
            "keywords": selected.get('keywords', []),
            "language": selected.get('language', 'General')
        }

    def get_question_by_id(self, q_id):
        for q in self.questions_data:
            if q.get('id') == q_id:
                return q
        return None

    def get_question_by_text(self, text):
        # Clean text for loose matching
        search_text = text.lower().strip()
        for q in self.questions_data:
            q_text = q.get('text', '').lower().strip()
            if q_text in search_text or search_text in q_text:
                return q
        return None
