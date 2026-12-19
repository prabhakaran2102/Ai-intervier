import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, History, Trophy, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { scoreService } from '../services/api';

const HomePage = () => {
    const navigate = useNavigate();
    const [previousScores, setPreviousScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
            return;
        }

        const fetchScores = async () => {
            try {
                const data = await scoreService.getUserScores(user.id);
                // Format data to match UI expectations
                const formattedScores = data.interviews.map(i => ({
                    date: new Date(i.startedAt).toLocaleDateString(),
                    role: i.jobRole,
                    score: i.score?.totalScore || 0,
                    status: i.score?.passed ? 'Pass' : 'Fail'
                }));
                setPreviousScores(formattedScores);
            } catch (error) {
                console.error('Failed to fetch scores:', error);
                // Fallback to mock data if backend fails but let's keep it empty for now
            } finally {
                setLoading(false);
            }
        };

        fetchScores();
    }, [navigate, user.id]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen p-6 pb-20">
            {/* Header / Nav */}
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex justify-between items-center mb-12 container-custom py-4"
            >
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/login')}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                        title="Back to Login"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        InterviBot
                    </span>
                </div>
                <button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-all"
                >
                    Log Out
                </button>
            </motion.nav>

            <div className="container-custom max-w-5xl">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="glass-panel p-10 mb-12 text-center relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />

                    <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
                        Practice Like a <span className="text-blue-400">Pro</span>
                    </h1>
                    <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                        "Practice. Learn. Improve. Your dream job is one conversation away."
                        <br />
                        <span className="text-sm text-gray-500 mt-2 block">InterviBot guides you in real-time with AI feedback.</span>
                    </p>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/select-language')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-600/30 flex items-center gap-2 mx-auto transition-all"
                    >
                        Start New Interview <ArrowRight />
                    </motion.button>
                </motion.div>

                {/* Previous Scores */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex justify-between items-end mb-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <History className="text-blue-400" /> Recent Attempts
                        </h2>
                        <button className="text-sm text-gray-400 hover:text-white transition-colors">
                            View All
                        </button>
                    </div>

                    <div className="glass-panel overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/10 text-gray-400 text-sm">
                                    <th className="p-4 font-medium">Date</th>
                                    <th className="p-4 font-medium">Role</th>
                                    <th className="p-4 font-medium">Score</th>
                                    <th className="p-4 font-medium">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {previousScores.map((attempt, index) => (
                                    <motion.tr
                                        key={index}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + index * 0.1 }}
                                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                    >
                                        <td className="p-4 text-gray-300">{attempt.date}</td>
                                        <td className="p-4 font-medium">{attempt.role}</td>
                                        <td className="p-4">
                                            <div className="w-full bg-gray-800 rounded-full h-2 mb-1 max-w-[100px]">
                                                <div
                                                    className={`h-2 rounded-full ${attempt.score >= 60 ? 'bg-green-500' : 'bg-red-500'}`}
                                                    style={{ width: `${attempt.score}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-gray-400">{attempt.score}%</span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium ${attempt.status === 'Pass'
                                                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                                }`}>
                                                {attempt.status}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default HomePage;
