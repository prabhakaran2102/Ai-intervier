import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Code, Check, ArrowRight, ChevronRight, Layers, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const languages = [
    { id: 'python', name: 'Python', category: 'Core' },
    { id: 'c', name: 'C', category: 'Core' },
    { id: 'cpp', name: 'C++', category: 'Core' },
    { id: 'java', name: 'Java', category: 'Core' },
    { id: 'javascript', name: 'JavaScript', category: 'Industry' },
    { id: 'typescript', name: 'TypeScript', category: 'Industry' },
    { id: 'csharp', name: 'C#', category: 'Industry' },
    { id: 'php', name: 'PHP', category: 'Industry' },
    { id: 'ruby', name: 'Ruby', category: 'Industry' },
    { id: 'go', name: 'Go', category: 'Industry' },
    { id: 'swift', name: 'Swift', category: 'Industry' },
    { id: 'kotlin', name: 'Kotlin', category: 'Industry' },
    { id: 'r', name: 'R', category: 'Industry' },
    { id: 'sql', name: 'SQL', category: 'Industry' },
    { id: 'dart', name: 'Dart', category: 'Industry' },
    { id: 'scala', name: 'Scala', category: 'Industry' },
    { id: 'rust', name: 'Rust', category: 'Industry' },
    { id: 'matlab', name: 'MATLAB', category: 'Industry' },
    { id: 'bash', name: 'Bash', category: 'Industry' },
];

const LanguageSelectionPage = () => {
    const [selectedLangs, setSelectedLangs] = useState([]);
    const navigate = useNavigate();

    const toggleLanguage = (id) => {
        if (selectedLangs.includes(id)) {
            setSelectedLangs(selectedLangs.filter(lang => lang !== id));
        } else {
            setSelectedLangs([...selectedLangs, id]);
        }
    };

    const handleNext = () => {
        if (selectedLangs.length > 0) {
            localStorage.setItem('selectedLanguages', JSON.stringify(selectedLangs));
            navigate('/select-role');
        }
    };

    // Group by category
    const coreLangs = languages.filter(l => l.category === 'Core');
    const industryLangs = languages.filter(l => l.category === 'Industry');

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggeredChildren: 0.05 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <div className="min-h-screen p-6 pb-32 flex flex-col items-center">
            <button
                onClick={() => navigate('/home')}
                className="self-start mb-4 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white flex items-center gap-2"
            >
                <ArrowLeft size={20} />
                <span>Back</span>
            </button>

            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center mb-10 mt-8"
            >
                <h1 className="text-3xl font-bold mb-2">Choose Your Arsenal 🛠️</h1>
                <p className="text-gray-400">Select the languages you want to be interviewed in.</p>
            </motion.div>

            <div className="w-full max-w-4xl mb-24">
                {/* Core Languages */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4 text-blue-400 font-semibold uppercase text-xs tracking-wider">
                        <Layers size={14} /> Core / Beginner
                    </div>
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="grid grid-cols-2 md:grid-cols-4 gap-4"
                    >
                        {coreLangs.map((lang) => (
                            <LanguageCard
                                key={lang.id}
                                lang={lang}
                                isSelected={selectedLangs.includes(lang.id)}
                                toggle={toggleLanguage}
                                variants={itemVariants}
                            />
                        ))}
                    </motion.div>
                </div>

                {/* Industry Languages */}
                <div>
                    <div className="flex items-center gap-2 mb-4 text-purple-400 font-semibold uppercase text-xs tracking-wider">
                        <Code size={14} /> Industry Standard
                    </div>
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4"
                    >
                        {industryLangs.map((lang) => (
                            <LanguageCard
                                key={lang.id}
                                lang={lang}
                                isSelected={selectedLangs.includes(lang.id)}
                                toggle={toggleLanguage}
                                variants={itemVariants}
                            />
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Floating Footer Bar */}
            <motion.div
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="fixed bottom-0 left-0 right-0 w-full p-6 bg-black/95 backdrop-blur-xl border-t-2 border-t-blue-500/50 flex justify-between items-center z-50 shadow-2xl shadow-blue-900/20"
            >
                <div className="text-base text-gray-400 max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div>
                        <span className="text-white font-bold text-2xl mr-2">{selectedLangs.length}</span>
                        languages selected
                    </div>

                    <button
                        onClick={handleNext}
                        disabled={selectedLangs.length === 0}
                        className={`flex items-center gap-3 px-10 py-4 rounded-xl font-bold text-lg transition-all ${selectedLangs.length > 0
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40'
                            : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        Next Step <ChevronRight size={22} />
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

const LanguageCard = ({ lang, isSelected, toggle, variants }) => {
    return (
        <motion.div
            variants={variants}
            onClick={() => toggle(lang.id)}
            className={`relative p-4 rounded-xl cursor-pointer border transition-all ${isSelected
                ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.25)]'
                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                }`}
        >
            <div className="flex justify-between items-start">
                <span className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                    {lang.name}
                </span>
                {isSelected && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-blue-500 text-white rounded-full p-0.5"
                    >
                        <Check size={12} />
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default LanguageSelectionPage;
