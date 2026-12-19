import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:3000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor for auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },
    register: async (name, email, password) => {
        const response = await api.post('/auth/register', { name, email, password });
        return response.data;
    },
};

export const interviewService = {
    startInterview: async (userId, languages, skills, jobRole) => {
        const response = await api.post('/interviews/start', { userId, languages, skills, jobRole });
        return response.data;
    },
    getQuestion: async (interviewId, userAnswer = null) => {
        const response = await api.post(`/interviews/${interviewId}/question`, { userAnswer });
        return response.data;
    },
    submitAnswer: async (interviewId, questionId, questionText, userAnswer) => {
        const response = await api.post(`/interviews/${interviewId}/answer`, { questionId, questionText, userAnswer });
        return response.data;
    },
    completeInterview: async (interviewId) => {
        const response = await api.post(`/interviews/${interviewId}/complete`);
        return response.data;
    },
    getRecommendedRoles: async (skills, languages) => {
        const response = await api.post('/interviews/recommend-roles', { skills, languages });
        return response.data;
    }
};

export const scoreService = {
    getUserScores: async (userId) => {
        const response = await api.get(`/scores/user/${userId}`);
        return response.data;
    },
    getScoreDetails: async (scoreId) => {
        const response = await api.get(`/scores/${scoreId}`);
        return response.data;
    },
};

export default api;
