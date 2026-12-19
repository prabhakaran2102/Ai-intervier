import requests
import json

BASE_URL = "http://127.0.0.1:5000"

def test_role_matching():
    print("\n[Test 1] Testing Role Matching Logic...")
    
    # CASE A: React + MongoDB -> Should favor Full Stack
    payload = {
        "skills": ["React.js", "MongoDB"],
        "languages": ["JavaScript"]
    }
    resp = requests.post(f"{BASE_URL}/ai/select-job-role", json=payload)
    roles = resp.json()['roles']
    print(f"Skills: {payload['skills']} | Top Role: {roles[0]['title']} ({roles[0]['match']}%)")
    
    # CASE B: Python + SQL -> Should favor Backend
    payload = {
        "skills": ["SQL", "Django"],
        "languages": ["Python"]
    }
    resp = requests.post(f"{BASE_URL}/ai/select-job-role", json=payload)
    roles = resp.json()['roles']
    print(f"Skills: {payload['skills']} | Top Role: {roles[0]['title']} ({roles[0]['match']}%)")

def test_multi_language_mixing():
    print("\n[Test 2] Testing Multi-Language Question Selection & Switching Prefixes...")
    interview_id = "test_multi_lang_123"
    role = "Backend Engineer"
    langs = ["python", "cpp"]
    
    asked = []
    history = []
    for i in range(4):
        # Pass history to trigger natural prefixes
        resp = requests.post(f"{BASE_URL}/ai/get-question", json={
            "interview_id": interview_id,
            "role": role,
            "languages": langs,
            "exclude_ids": asked,
            "history": history
        })
        data = resp.json()
        q_text = data['text']
        print(f"Turn {i+1}: {q_text[:120]}...")
        
        # Simulating a user answer
        history.append({"role": "assistant", "content": q_text})
        history.append({"role": "user", "content": "This is a dummy technical answer."})
        asked.append(data['id'])

if __name__ == "__main__":
    try:
        test_role_matching()
        test_multi_language_mixing()
    except Exception as e:
        print(f"Error: {e}")
