import requests
import json
import time

BASE_URL = "http://127.0.0.1:5000"

def test_conversation_flow():
    print("Testing Conversation Flow...")
    
    # 1. Start session
    interview_id = "test_session_" + str(int(time.time()))
    
    # 2. Get first question
    print("\n[Step 1] Getting first question...")
    resp = requests.post(f"{BASE_URL}/ai/get-question", json={
        "interview_id": interview_id,
        "role": "Full Stack Developer",
        "skills": ["React", "Node.js"]
    })
    q1 = resp.json()
    print(f"Q1: {q1['text']}")
    
    # 3. Submit a VAGUE answer to trigger follow-up
    print("\n[Step 2] Submitting vague answer...")
    resp = requests.post(f"{BASE_URL}/ai/evaluate-answer", json={
        "interview_id": interview_id,
        "question_id": q1['id'],
        "question_text": q1['raw_question'],
        "user_answer": "I use some locking mechanism to handle race conditions.",
        "role": "Full Stack Developer"
    })
    eval1 = resp.json()
    print(f"Eval: {eval1['conversational_feedback']}")
    
    # 4. Get next question (should be a follow-up)
    print("\n[Step 3] Getting next question (expecting follow-up)...")
    resp = requests.post(f"{BASE_URL}/ai/get-question", json={
        "interview_id": interview_id,
        "role": "Full Stack Developer",
        "history": [{"role": "user", "content": "I use some locking mechanism to handle race conditions."}]
    })
    q2 = resp.json()
    print(f"Q2: {q2['text']}")
    
    if q2['id'] == 'followup':
        print("\n✅ SUCCESS: AI correctly injected a follow-up!")
    else:
        print("\n❌ FAILURE: AI did not inject a follow-up.")

if __name__ == "__main__":
    try:
        test_conversation_flow()
    except Exception as e:
        print(f"Error: {e}")
