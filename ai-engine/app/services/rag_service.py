import chromadb
from sentence_transformers import SentenceTransformer
import os
import json
import logging

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self, db_path="./data/vector_db"):
        # Absolute path to ensure consistency
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        full_db_path = os.path.join(base_dir, "data", "vector_db")
        
        if not os.path.exists(os.path.join(base_dir, "data")):
            os.makedirs(os.path.join(base_dir, "data"))
        
        # Initialize ChromaDB
        logger.info(f"Initializing ChromaDB at {full_db_path}")
        self.client = chromadb.PersistentClient(path=full_db_path)
        self.collection = self.client.get_or_create_collection(name="questions")
        
        # Use the same high-quality neural model as the scorer
        logger.info("RAGService loading neural embedding model...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        logger.info("RAGService Neural Embedding Model Loaded! 🧠")

    def add_questions_from_json(self, json_file):
        """Loads and embeds all questions from the technical database."""
        try:
            with open(json_file, 'r') as f:
                questions = json.load(f)
            
            ids = []
            documents = []
            metadatas = []
            
            for q in questions:
                # Create a search document combining role, language, text, and keywords
                search_text = f"Role: {q.get('role')} | Language: {q.get('language')} | Question: {q.get('text')} | Keywords: {', '.join(q.get('keywords', []))}"
                
                ids.append(q['id'])
                documents.append(search_text)
                metadatas.append({
                    "id": q['id'],
                    "role": q.get('role'),
                    "language": q.get('language', 'General'),
                    "difficulty": q.get('difficulty', 'Medium'),
                    "original_text": q.get('text')
                })
            
            # Batch add to ChromaDB
            self.collection.upsert(
                ids=ids,
                documents=documents,
                metadatas=metadatas
            )
            logger.info(f"RAG Database updated with {len(questions)} technical questions.")
            return True
        except Exception as e:
            logger.error(f"Error seeding RAG DB: {e}")
            return False

    def retrieve_relevant(self, role, user_context="", target_difficulty="Medium", exclude_ids=None, target_languages=None, top_k=5):
        """Uses Neural Vector Search to find the most relevant question, excluding already asked ones."""
        try:
            # Combine role, target language(s), and user's last answer/skills for vector search
            langs_str = ", ".join(target_languages) if target_languages else "any"
            query = f"Role: {role} | Preferred Languages: {langs_str} | Context: {user_context}"
            
            # Prepare metadata filter
            where_filter = {"role": role}
            
            results = self.collection.query(
                query_texts=[query],
                n_results=top_k + len(exclude_ids or []),
                where=where_filter
            )
            
            if not results['metadatas'] or not results['metadatas'][0]:
                logger.warning(f"No RAG results found for role {role}")
                return None
                
            # Filter matches by language and exclusion list
            asked_ids = set(exclude_ids or [])
            valid_matches = [m for m in results['metadatas'][0] if m['id'] not in asked_ids]
            
            # Prioritize target languages if provided
            if target_languages:
                lang_matches = [m for m in valid_matches if m.get('language', '').lower() in [l.lower() for l in target_languages]]
                if lang_matches:
                    valid_matches = lang_matches

            if not valid_matches:
                return None

            diff_matches = [m for m in valid_matches if m['difficulty'] == target_difficulty]
            
            selection = diff_matches[0] if diff_matches else valid_matches[0]
            
            return {
                "id": selection.get('id', 'unknown'),
                "text": selection.get('original_text', selection.get('text', '')),
                "difficulty": selection.get('difficulty', target_difficulty),
                "language": selection.get('language', 'General')
            }
        except Exception as e:
            logger.error(f"RAG Retrieval failed: {e}")
            return None
