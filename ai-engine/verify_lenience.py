import requests
import json

BASE_URL = "http://127.0.0.1:5000"

def test_evaluation_lenience():
    print("\n[Test] Testing Evaluation Lenience (Conceptual Understanding)...")
    
    # Question: Explain the Global Interpreter Lock (GIL) in Python...
    # Answer: "It's a lock in Python that makes it so only one thing can happen at a time in the main code. This helps manage memory but stops it from being truly fast on many cores."
    # This answer has NO technical keywords like "mutex", "bytecode", "CPython", but is conceptually correct.
    
    payload = {
        "question_text": "Explain the Global Interpreter Lock (GIL) in Python and how it affects multi-threaded programs.",
        "user_answer": "It's a lock in Python that makes it so only one thing can happen at a time in the main code. This helps manage memory but stops it from being truly fast on many cores.",
        "role": "Backend Engineer",
        "interview_id": "test_lenience_999",
        "history": []
    }
    
    print(f"Submitting 'Relatable' Answer: {payload['user_answer']}")
    resp = requests.post(f"{BASE_URL}/ai/evaluate-answer", json=payload)
    result = resp.json()
    
    print(f"\nResult:")
    print(f"Score: {result['score']}")
    print(f"Tier: {result['tier']}")
    print(f"Feedback: {result['feedback']}")
    
    if result['tier'] in ['CORRECT', 'PARTIAL'] and result['score'] >= 40:
        print("\n✅ SUCCESS: Lenient evaluation confirmed.")
    else:
        print("\n❌ FAILURE: Evaluation still too strict.")

if __name__ == "__main__":
    try:
        test_evaluation_lenience()
    except Exception as e:
        print(f"Error: {e}")
