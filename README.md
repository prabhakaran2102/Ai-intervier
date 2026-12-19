# InterviBot - AI-Powered Chat Interviewer 🤖

A comprehensive AI-driven interview preparation platform with a beautiful dark UI, local AI engine, and real-time feedback.

## 🎨 Features

- ✨ **Beautiful Dark UI** - Glassmorphism design with smooth Framer Motion animations
- 🧠 **Local AI Engine** - Privacy-first with Ollama + Llama 3.1 (no external APIs)
- 💬 **ChatGPT-style Interface** - Real-time typing effects and emoji-driven feedback
- 📊 **Smart Evaluation** - 3-tier answer grading (Wrong/Partial/Correct)
- 🎯 **Adaptive Difficulty** - Questions adjust based on your performance
- 📈 **Progress Tracking** - Detailed scores and improvement suggestions

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- Python 3.9+
- PostgreSQL
- [Ollama](https://ollama.ai) (for local AI)

### 1. Frontend Setup ✅ (READY TO USE)
```bash
cd intervibot/frontend
npm install
npm run dev
```
**Frontend is now running at http://localhost:5173** 🎉

### 2. Backend Setup (Optional - for full functionality)
```bash
cd intervibot/backend

# Install dependencies
npm install

# Setup database
createdb intervibot
npx prisma migrate dev --name init
npx prisma generate

# Create .env file
echo "DATABASE_URL=postgresql://user:password@localhost:5432/intervibot" > .env
echo "JWT_SECRET=your-secret-key" >> .env
echo "AI_ENGINE_URL=http://localhost:5000" >> .env

# Start server
npm run dev
```

### 3. AI Engine Setup (Optional - for real AI responses)
```bash
cd intervibot/ai-engine

# Install Ollama and pull model
ollama pull llama3.1:8b

# Install Python dependencies
pip install -r requirements.txt

# Create .env
echo "OLLAMA_HOST=http://localhost:11434" > .env
echo "OLLAMA_MODEL=llama3.1:8b" >> .env

# Start AI engine
python app/main.py
```

## 📁 Project Structure

```
intervibot/
├── frontend/          ✅ React + Vite (COMPLETE & STYLED)
│   ├── Login Page
│   ├── Home Page
│   ├── Language Selection
│   ├── Job Role Selection
│   ├── Chat Interview
│   └── Final Score Page
├── backend/           🔧 Node.js + Express + Prisma
└── ai-engine/         🧠 Python + FastAPI + Ollama
```

## 🎮 Current Status

### ✅ Fully Working (Frontend Only Mode)
You can explore the **entire UI flow** right now:
- Beautiful dark theme with glassmorphism
- Smooth animations and transitions
- All pages are navigable with back buttons
- Mock data for previewing the experience

### 🔧 Requires Setup (Full Stack Mode)
To get real AI responses and save scores:
1. Set up PostgreSQL database
2. Configure backend server
3. Install and configure Ollama
4. Start all 3 services

## 🎯 Usage

1. **Start the frontend** (already working!)
2. Navigate through the pages to see the beautiful UI
3. Login → Select Languages → Choose Skills → AI suggests roles → Start Interview
4. Get real-time feedback with emojis
5. View final score with detailed breakdown

## 💡 Notes

- The frontend works **completely standalone** for UI exploration
- Backend integration is optional and adds data persistence
- AI engine enables real question evaluation
- All storage requirements fit within 10GB

---

Built with ❤️ for interview preparation
