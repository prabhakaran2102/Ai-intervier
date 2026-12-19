# InterviBot - Project Documentation

## 🎯 Project Overview

InterviBot is an AI-powered interview preparation platform designed to help users practice technical interviews with real-time AI feedback, all while maintaining complete privacy with a local AI engine.

## 🏗️ Architecture

### Frontend (React + Vite)
- **Framework**: React 18 with Vite for fast development
- **Styling**: Tailwind CSS v3 + Custom CSS variables
- **Animations**: Framer Motion for smooth transitions
- **Icons**: Lucide React
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios

### Backend (Node.js + Express)
- **Server**: Express.js
- **Database ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Database**: PostgreSQL
- **CORS**: Enabled for frontend communication

### AI Engine (Python + FastAPI)
- **Framework**: FastAPI for REST API
- **LLM**: Ollama with Llama 3.1 8B (local)
- **Vector DB**: ChromaDB for RAG
- **Embeddings**: Sentence Transformers

## 📋 Features

### ✅ Implemented Features

#### User Experience
- 🎨 Dark theme with glassmorphism design
- ✨ Smooth page transitions and animations
- 📱 Fully responsive design
- 🔙 Back navigation on all pages
- 📊 Visual score representation

#### Interview Flow
1. **Authentication** - Login/Register with animated UI
2. **Language Selection** - Choose from 19+ programming languages
3. **Skill Assessment** - Select technical skills
4. **AI Role Matching** - Get job role suggestions based on skills
5. **Live Interview** - Chat-based interview with real-time feedback
6. **Score Analysis** - Detailed breakdown with improvement tips

#### AI Features (When Fully Set Up)
- 🧠 Local AI processing (100% private)
- 🎯 3-tier answer evaluation (Wrong/Partial/Correct)
- 💡 Contextual feedback with emojis
- 📈 Adaptive difficulty
- 🔍 RAG-based question retrieval

### 🔄 Data Flow

```
User Login → Select Languages → Choose Skills 
    ↓
AI Analyzes Skills → Suggests Job Roles
    ↓
User Selects Role → Interview Starts
    ↓
User Answers → AI Evaluates (0-100 score)
    ↓
Continue Until Complete → Final Score & Feedback
```

## 🎨 Design System

### Color Palette
- **Background**: `#050505` (Deep black)
- **Primary**: `#3b82f6` (Sapphire blue)
- **Accent**: `#8b5cf6` (Purple)
- **Success**: `#10b981` (Green)
- **Error**: `#ef4444` (Red)
- **Warning**: `#f59e0b` (Amber)

### Glassmorphism
- Semi-transparent backgrounds (`rgba(255, 255, 255, 0.03)`)
- Backdrop blur effect
- Subtle borders
- Shadow effects

### Typography
- **Font**: Inter (Google Fonts fallback to system fonts)
- **Base Size**: 16px
- **Line Height**: 1.6

## 📁 Project Structure

```
intervibot/
├── frontend/                    # React application
│   ├── src/
│   │   ├── pages/              # All page components
│   │   │   ├── LoginPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LanguageSelectionPage.jsx
│   │   │   ├── JobRoleSelectionPage.jsx
│   │   │   ├── ChatInterviewPage.jsx
│   │   │   └── FinalScorePage.jsx
│   │   ├── App.jsx             # Main app with routing
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── backend/                     # Node.js API
│   ├── src/
│   │   ├── routes/             # API routes
│   │   │   ├── auth.routes.js
│   │   │   ├── interview.routes.js
│   │   │   └── score.routes.js
│   │   └── server.js           # Express server
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   └── package.json
│
├── ai-engine/                   # Python AI service
│   ├── app/
│   │   ├── services/           # AI services
│   │   │   ├── ollama_service.py
│   │   │   ├── rag_service.py
│   │   │   └── question_manager.py
│   │   └── main.py             # FastAPI server
│   ├── data/
│   │   └── questions/          # Question bank
│   └── requirements.txt
│
├── README.md                    # Main documentation
├── QUICK_START.md              # Quick start guide
├── start_all.bat               # Launch script
└── setup_backend.bat           # Backend setup script
```

## 🔐 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token authentication
- Environment variable configuration
- CORS protection
- Input validation (when backend is active)

## 🚀 Performance Optimizations

- Vite for fast HMR in development
- Code splitting with React.lazy (future)
- Optimized bundle size
- Efficient re-renders with React.memo (where needed)
- Lazy loading for images (future)

## 📊 Database Schema

### Users
- id, name, email, password (hashed), createdAt

### Interviews
- id, userId, languages[], skills[], jobRole, status, startedAt, endedAt

### Questions
- id, interviewId, questionText, userAnswer, evaluationTier, score, feedback

### Scores
- id, interviewId, totalScore, wrongCount, partialCount, correctCount, passed

## 🔮 Future Enhancements

- [ ] Audio/video interview mode
- [ ] Interview recording and playback
- [ ] Peer comparison analytics
- [ ] Custom question bank upload
- [ ] Interview scheduling
- [ ] Team collaboration features
- [ ] Mobile app (React Native)
- [ ] Multi-language support (i18n)

## 📝 License

This project is for educational purposes.

---

**Built with ❤️ for better interview preparation**
