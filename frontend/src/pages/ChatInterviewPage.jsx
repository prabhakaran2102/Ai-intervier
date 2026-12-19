import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MoreVertical, XCircle, Sparkles } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewService } from '../services/api';

const ChatInterviewPage = () => {
    const { roleId } = useParams();
    const navigate = useNavigate();
    const [interviewId, setInterviewId] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [questionCount, setQuestionCount] = useState(0);
    const MAX_QUESTIONS = 5;

    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            sender: 'ai',
            text: "Hello! I'm InterviBot. I'm preparing your interview for the **" + localStorage.getItem('jobRole') + "** role. Just a moment...",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const hasInitialized = useRef(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Start Interview on Load
    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        const startInterview = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                const langs = JSON.parse(localStorage.getItem('selectedLanguages') || '[]');
                const skills = JSON.parse(localStorage.getItem('selectedSkills') || '[]');
                const jobRole = localStorage.getItem('jobRole');

                const { interview } = await interviewService.startInterview(user.id, langs, skills, jobRole);
                setInterviewId(interview.id);

                // Natural delay after greeting
                setIsTyping(true);
                await new Promise(resolve => setTimeout(resolve, 2500));

                // Get first question
                const { question } = await interviewService.getQuestion(interview.id);
                setCurrentQuestion(question);
                setQuestionCount(1);

                const aiMsg = {
                    id: `q-init-${Date.now()}`,
                    sender: 'ai',
                    text: question.text,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                };
                setMessages(prev => {
                    // Final safety against double initial questions
                    if (prev.some(m => m.id.startsWith('q-init'))) return prev;
                    return [...prev, aiMsg];
                });
            } catch (error) {
                console.error('Failed to start interview:', error);
                setMessages(prev => [...prev, {
                    id: `error-${Date.now()}`,
                    sender: 'ai',
                    text: `⚠️ **Start Failure:** ${error.response?.data?.error || "Unable to start interview. Please ensure all backend services are running on 127.0.0.1."}`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            } finally {
                setIsTyping(false);
            }
        };

        startInterview();
    }, []);

    const handleSend = async () => {
        if (!inputValue.trim() || isTyping) return;

        const userMsgText = inputValue;
        const msgId = Date.now();
        const userMsg = {
            id: `u-${msgId}`,
            sender: 'user',
            text: userMsgText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        try {
            // 1. Submit current answer
            const { evaluation } = await interviewService.submitAnswer(
                interviewId,
                currentQuestion.id, // Precise ID lookup
                currentQuestion.raw_question || currentQuestion.text,
                userMsgText
            );

            // Natural delay for "thinking" about the answer
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Format evaluation feedback
            const feedbackMsg = {
                id: `f-${Date.now()}`,
                sender: 'ai',
                text: evaluation.conversational_feedback || evaluation.feedback,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, feedbackMsg]);

            // 2. Fetch the next turn (could be a follow-up or a new question)
            const { question: nextQuestion } = await interviewService.getQuestion(interviewId);

            const isFollowup = nextQuestion.id === 'followup';

            // If it's a main question and we've reached the limit, finish instead.
            // EXCEPT if it's a follow-up, we always show it.
            if (questionCount >= MAX_QUESTIONS && !isFollowup) {
                // 3. Complete interview
                const { score } = await interviewService.completeInterview(interviewId);
                setTimeout(() => {
                    const finalMsg = {
                        id: Date.now() + 3,
                        sender: 'ai',
                        text: "🎉 Interview complete! I've analyzed your performance. Click below to see your results.",
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isAction: true
                    };
                    setMessages(prev => [...prev, finalMsg]);
                    setIsTyping(false);
                }, 1000);

                setTimeout(() => {
                    navigate(`/score/${score.id}`);
                }, 3000);
                return;
            }

            // Otherwise, show the question
            setCurrentQuestion(nextQuestion);
            if (!isFollowup) {
                setQuestionCount(prev => prev + 1);
            }

            setIsTyping(true);
            const delay = Math.min(3000, 1000 + (nextQuestion.text.length * 20));

            setTimeout(() => {
                const nextQMsg = {
                    id: `q-${Date.now()}`,
                    sender: 'ai',
                    text: nextQuestion.text,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                };
                setMessages(prev => [...prev, nextQMsg]);
                setIsTyping(false);
            }, delay);
        } catch (error) {
            console.error('Error in interview cycle:', error);
            const errorMsg = {
                id: Date.now() + 3,
                sender: 'ai',
                text: `⚠️ **Processing Error:** ${error.response?.data?.error || "Communication failure with AI brain."}`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMsg]);
            setIsTyping(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="h-screen flex flex-col pt-4 pb-0 bg-black overflow-hidden relative">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-white/10 z-20 bg-black/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center">
                        <Sparkles className="text-white" size={20} />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg">InterviBot AI</h2>
                        <p className="text-xs text-green-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Online
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/home')}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                >
                    <XCircle size={24} />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 container-custom max-w-4xl scrollbar-hide">
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-lg backdrop-blur-sm border ${msg.sender === 'user'
                                    ? 'bg-blue-600 text-white rounded-br-none border-blue-500'
                                    : 'glass-panel text-gray-100 rounded-bl-none border-white/10'
                                    }`}
                            >
                                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                <div className={`text-[10px] mt-2 opacity-60 ${msg.sender === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                                    {msg.timestamp}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Typing Indicator */}
                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-start"
                    >
                        <div className="glass-panel px-4 py-3 rounded-2xl rounded-bl-none flex gap-1.5 items-center">
                            <motion.div
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                className="w-2 h-2 bg-gray-400 rounded-full"
                            />
                            <motion.div
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                className="w-2 h-2 bg-gray-400 rounded-full"
                            />
                            <motion.div
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                className="w-2 h-2 bg-gray-400 rounded-full"
                            />
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 bg-black/80 backdrop-blur-lg border-t border-white/10 z-20">
                <div className="container-custom max-w-4xl relative">
                    <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your answer here..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-4 text-white focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all resize-none h-16 md:h-20 scrollbar-hide"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-lg shadow-blue-600/20"
                    >
                        <Send size={20} />
                    </button>
                </div>
                <p className="text-center text-xs text-gray-600 mt-2">
                    AI can make mistakes. Please verify important information.
                </p>
            </div>
        </div>
    );
};

export default ChatInterviewPage;
