import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let data;
            if (isLogin) {
                data = await authService.login(formData.email, formData.password);
            } else {
                data = await authService.register(formData.name, formData.email, formData.password);
            }

            // Save token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            navigate('/home');
        } catch (err) {
            if (err.code === 'ERR_NETWORK') {
                setError('Backend server is not running. Please start it using start_all.bat');
            } else {
                setError(err.response?.data?.error || 'Authentication failed. Please check your credentials.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden">
            {/* Decorative Elements */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
                className="absolute top-20 left-20 text-blue-500/30"
            >
                <Sparkles size={48} />
            </motion.div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="glass-panel w-full max-w-md p-8 relative z-20"
            >
                <div className="text-center mb-8">
                    <motion.h1
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2"
                    >
                        InterviBot
                    </motion.h1>
                    <p className="text-gray-400 text-sm">
                        {isLogin ? "Welcome back, future expert!" : "Start your preparation journey today."}
                    </p>
                </div>

                {/* Toggle Switch */}
                <div className="flex bg-black/40 p-1 rounded-lg mb-8 relative">
                    <motion.div
                        className="absolute bg-blue-600/20 w-[calc(50%-4px)] h-[calc(100%-8px)] rounded-md top-1"
                        animate={{ x: isLogin ? 0 : "100%" }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                    <button
                        type="button"
                        className={`flex-1 py-2 text-sm font-medium rounded-md relative z-10 transition-colors ${isLogin ? 'text-white' : 'text-gray-400'}`}
                        onClick={() => setIsLogin(true)}
                    >
                        Log In
                    </button>
                    <button
                        type="button"
                        className={`flex-1 py-2 text-sm font-medium rounded-md relative z-10 transition-colors ${!isLogin ? 'text-white' : 'text-gray-400'}`}
                        onClick={() => setIsLogin(false)}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <AnimatePresence mode="wait">
                        {!isLogin && (
                            <motion.div
                                key="name"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-gray-500" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        className="input-field pl-10"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-gray-500" size={18} />
                        <input
                            type="email"
                            placeholder="Email Address"
                            className="input-field pl-10"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>

                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-500" size={18} />
                        <input
                            type="password"
                            placeholder="Password"
                            className="input-field pl-10"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    {isLogin && (
                        <div className="flex justify-between items-center text-xs text-gray-400">
                            <label className="flex items-center cursor-pointer hover:text-white transition-colors">
                                <input type="checkbox" className="mr-2 accent-blue-500" /> Remember me
                            </label>
                            <a href="#" className="hover:text-blue-400 transition-colors">Forgot Password?</a>
                        </div>
                    )}

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center"
                        >
                            {error}
                        </motion.div>
                    )}

                    <motion.button
                        whileHover={!loading ? { scale: 1.02 } : {}}
                        whileTap={!loading ? { scale: 0.98 } : {}}
                        disabled={loading}
                        className={`w-full glass-button py-3 rounded-lg font-semibold flex items-center justify-center gap-2 mt-6 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={18} />
                        ) : (
                            <>
                                {isLogin ? "Sign In" : "Create Account"}
                                <ArrowRight size={18} />
                            </>
                        )}
                    </motion.button>
                </form>

                <p className="mt-6 text-center text-xs text-gray-500">
                    By continuing, you agree to our Terms of Service.
                </p>
            </motion.div>
        </div>
    );
};

export default LoginPage;
