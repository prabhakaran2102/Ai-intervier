import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, Home, CheckCircle, AlertTriangle, XCircle, TrendingUp, Loader2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { scoreService } from '../services/api';

const FinalScorePage = () => {
    const { interviewId } = useParams();
    const navigate = useNavigate();
    const [scoreData, setScoreData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchScore = async () => {
            try {
                const { score } = await scoreService.getScoreDetails(interviewId);
                setScoreData({
                    score: score.totalScore,
                    pass: score.passed,
                    correctCount: score.correctCount,
                    partialCount: score.partialCount,
                    wrongCount: score.wrongCount,
                    feedback: score.passed ? "Great job! You showed strong understanding of the role's core concepts. Ready for the real thing!" : "A good effort, but there's room for improvement. Keep practicing!",
                    suggestions: [
                        "Review the topics where you got feedback 💡",
                        "Focus on the 'Why' behind implementation details",
                        "Practice explaining complex concepts simply"
                    ]
                });
            } catch (error) {
                console.error('Failed to fetch score:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchScore();
    }, [interviewId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <Loader2 className="animate-spin text-blue-500" size={48} />
            </div>
        );
    }

    if (!scoreData) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-black p-4 text-center">
                <h2 className="text-2xl font-bold mb-4">Results not found 😢</h2>
                <button onClick={() => navigate('/home')} className="glass-button px-6 py-2 rounded-lg">Return Home</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 flex flex-col items-center justify-center">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-panel w-full max-w-2xl p-8 relative overflow-hidden"
            >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-green-500" />

                <div className="text-center mb-8">
                    <motion.div
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        className="inline-flex items-center justify-center p-4 bg-blue-500/20 rounded-full mb-4 text-blue-400"
                    >
                        <Trophy size={48} />
                    </motion.div>
                    <h1 className="text-3xl font-bold mb-2">Interview Complete!</h1>
                    <p className="text-gray-400">Here's how you performed.</p>
                </div>

                {/* Score Display */}
                <div className="flex flex-col md:flex-row gap-6 mb-8 justify-center items-center">
                    <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="80" cy="80" r="70" stroke="#1f2937" strokeWidth="12" fill="transparent" />
                            <motion.circle
                                cx="80" cy="80" r="70"
                                stroke={scoreData.pass ? "#10b981" : "#ef4444"}
                                strokeWidth="12"
                                fill="transparent"
                                strokeDasharray="440"
                                initial={{ strokeDashoffset: 440 }}
                                animate={{ strokeDashoffset: 440 - (440 * scoreData.score) / 100 }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute text-center">
                            <span className="text-4xl font-bold block">{scoreData.score}%</span>
                            <span className={`text-sm font-bold uppercase ${scoreData.pass ? 'text-green-500' : 'text-red-500'}`}>
                                {scoreData.pass ? 'Passed' : 'Failed'}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-3 w-full md:w-auto">
                        <div className="glass-panel p-3 border-green-500/30 flex items-center gap-3">
                            <CheckCircle className="text-green-500" size={20} />
                            <span className="text-sm font-medium">Correct: {scoreData.correctCount}</span>
                        </div>
                        <div className="glass-panel p-3 border-yellow-500/30 flex items-center gap-3">
                            <AlertTriangle className="text-yellow-500" size={20} />
                            <span className="text-sm font-medium">Partial: {scoreData.partialCount}</span>
                        </div>
                        <div className="glass-panel p-3 border-red-500/30 flex items-center gap-3">
                            <XCircle className="text-red-500" size={20} />
                            <span className="text-sm font-medium">Wrong: {scoreData.wrongCount}</span>
                        </div>
                    </div>
                </div>

                {/* Feedback & Suggestions */}
                <div className="mb-8">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <TrendingUp size={18} className="text-blue-400" /> AI Feedback
                    </h3>
                    <p className="text-sm text-gray-300 mb-4 italic">"{scoreData.feedback}"</p>

                    <div className="glass-panel bg-black/30 p-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Areas for Improvement</h4>
                        <ul className="text-sm space-y-2">
                            {scoreData.suggestions.map((suggestion, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-1">•</span> {suggestion}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/home')}
                        className="flex-1 glass-button py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                    >
                        <Home size={18} /> Home
                    </button>
                    <button
                        onClick={() => navigate('/select-language')}
                        className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
                    >
                        <RotateCcw size={18} /> Try Again
                    </button>
                </div>

            </motion.div>
        </div>
    );
};

export default FinalScorePage;
