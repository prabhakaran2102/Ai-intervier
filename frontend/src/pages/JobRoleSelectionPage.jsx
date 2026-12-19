import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, CheckCircle, ArrowRight, Loader, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { interviewService } from '../services/api';

const mockSkills = [
    'React.js', 'Node.js', 'Django', 'Spring Boot', 'REST APIs',
    'GraphQL', 'Docker', 'Kubernetes', 'AWS', 'Machine Learning',
    'Data Structures', 'System Design', 'Python', 'Go', 'Rust',
    'Swift', 'Kotlin', 'Cybersecurity', 'Terraform', 'CI/CD',
    'PostgreSQL', 'MongoDB', 'Redis', 'TypeScript'
];

const JobRoleSelectionPage = () => {
    const navigate = useNavigate();
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [analyzing, setAnalyzing] = useState(false);
    const [roles, setRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState(null);

    const toggleSkill = (skill) => {
        if (selectedSkills.includes(skill)) {
            setSelectedSkills(selectedSkills.filter(s => s !== skill));
        } else {
            setSelectedSkills([...selectedSkills, skill]);
        }
    };

    const analyzeSkills = async () => {
        setAnalyzing(true);
        try {
            const savedLangs = JSON.parse(localStorage.getItem('selectedLanguages') || '[]');
            const { roles: recommendedRoles } = await interviewService.getRecommendedRoles(selectedSkills, savedLangs);

            // Set first role as selected by default
            if (recommendedRoles && recommendedRoles.length > 0) {
                setRoles(recommendedRoles);
                setSelectedRole(recommendedRoles[0].id);
            } else {
                setRoles([
                    { id: 'general', title: 'Software Engineer (General)', match: 60 }
                ]);
            }
        } catch (error) {
            console.error('Error analyzing skills:', error);
            // Fallback mock data if API fails locally
            setRoles([
                { id: 'fullstack', title: 'Full Stack Developer', match: 95 },
                { id: 'backend', title: 'Backend Engineer', match: 88 }
            ]);
        } finally {
            setAnalyzing(false);
        }
    };

    const startInterview = () => {
        if (selectedRole) {
            const roleTitle = roles.find(r => r.id === selectedRole)?.title || selectedRole;
            localStorage.setItem('selectedSkills', JSON.stringify(selectedSkills));
            localStorage.setItem('jobRole', roleTitle);
            navigate(`/interview/${selectedRole}`);
        }
    };

    return (
        <div className="min-h-screen p-6 flex flex-col items-center justify-center">
            <button
                onClick={() => navigate('/select-language')}
                className="self-start mb-6 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white flex items-center gap-2"
            >
                <ArrowLeft size={20} />
                <span>Back</span>
            </button>

            <motion.div className="w-full max-w-2xl">

                {/* Step 1: Skills Selection */}
                {!roles.length && !analyzing && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-3xl font-bold mb-2 text-center">What are your superpowers? ⚡</h1>
                        <p className="text-gray-400 text-center mb-8">Select your top skills from the list below.</p>

                        <div className="flex flex-wrap gap-3 justify-center mb-10">
                            {mockSkills.map(skill => (
                                <button
                                    key={skill}
                                    onClick={() => toggleSkill(skill)}
                                    className={`px-4 py-2 rounded-full border transition-all text-sm font-medium ${selectedSkills.includes(skill)
                                        ? 'bg-blue-600 border-blue-500 text-white'
                                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                        }`}
                                >
                                    {skill}
                                </button>
                            ))}
                        </div>

                        <div className="text-center">
                            <button
                                onClick={analyzeSkills}
                                disabled={selectedSkills.length === 0}
                                className="glass-button px-8 py-3 rounded-lg text-lg flex items-center gap-2 mx-auto disabled:opacity-50"
                            >
                                <Cpu size={20} /> Analyze & Find Roles
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Step 2: AI Analysis Animation */}
                {analyzing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center"
                    >
                        <div className="relative w-24 h-24 mx-auto mb-6">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                className="w-full h-full border-4 border-blue-500/30 border-t-blue-500 rounded-full"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Cpu className="text-blue-400 animate-pulse" size={32} />
                            </div>
                        </div>
                        <h2 className="text-xl font-bold mb-2">AI Engine is thinking...</h2>
                        <p className="text-gray-400">Analyzing your stack against market requirements.</p>
                    </motion.div>
                )}

                {/* Step 3: Role Suggestion */}
                {roles.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <h2 className="text-2xl font-bold mb-6 text-center">Here's what fits you best 🎯</h2>

                        <div className="space-y-4 mb-8">
                            {roles.map((role, idx) => (
                                <motion.div
                                    key={role.id}
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    onClick={() => setSelectedRole(role.id)}
                                    className={`p-5 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${selectedRole === role.id
                                        ? 'bg-blue-600/20 border-blue-500 shadow-lg'
                                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                                        }`}
                                >
                                    <div>
                                        <h3 className="font-bold text-lg">{role.title}</h3>
                                        <span className="text-green-400 text-sm font-mono">{role.match}% Match</span>
                                    </div>
                                    {selectedRole === role.id && <CheckCircle className="text-blue-400" />}
                                </motion.div>
                            ))}
                        </div>

                        <div className="text-center">
                            <button
                                onClick={startInterview}
                                disabled={!selectedRole}
                                className="bg-green-600 hover:bg-green-500 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg shadow-green-900/40 flex items-center gap-2 mx-auto transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Start Interview <ArrowRight />
                            </button>
                        </div>
                    </motion.div>
                )}

            </motion.div>
        </div>
    );
};

export default JobRoleSelectionPage;
