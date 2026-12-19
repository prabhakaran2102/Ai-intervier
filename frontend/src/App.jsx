import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import LanguageSelectionPage from './pages/LanguageSelectionPage';
import JobRoleSelectionPage from './pages/JobRoleSelectionPage';
import ChatInterviewPage from './pages/ChatInterviewPage';
import FinalScorePage from './pages/FinalScorePage';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-black text-white font-sans selection:bg-blue-500 selection:text-white">
                {/* Background Ambient Effects */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
                </div>

                <div className="relative z-10">
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/home" element={<HomePage />} />
                        <Route path="/select-language" element={<LanguageSelectionPage />} />
                        <Route path="/select-role" element={<JobRoleSelectionPage />} />
                        <Route path="/interview/:roleId" element={<ChatInterviewPage />} />
                        <Route path="/score/:interviewId" element={<FinalScorePage />} />
                        <Route path="/" element={<Navigate to="/login" replace />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
