const express = require('express');
const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();
const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:5000';

// Start a new interview
router.post('/start', async (req, res) => {
    try {
        const { userId, languages, skills, jobRole } = req.body;

        const interview = await prisma.interview.create({
            data: {
                userId,
                languages: JSON.stringify(languages || []),
                skills: JSON.stringify(skills || []),
                jobRole,
                status: 'IN_PROGRESS'
            }
        });

        res.json({ interview });
    } catch (error) {
        console.error('Error in /start:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get next question
router.post('/:id/question', async (req, res) => {
    try {
        const { id } = req.params;
        const { userAnswer } = req.body;

        const interview = await prisma.interview.findUnique({ where: { id } });
        if (!interview) return res.status(404).json({ error: 'Interview not found' });

        // Fetch history for ChatGPT-like context
        const questionRecords = await prisma.question.findMany({
            where: { interviewId: id },
            orderBy: { createdAt: 'asc' }
        });

        const history = [];
        const exclude_ids = [];
        questionRecords.forEach(q => {
            history.push({ role: 'assistant', content: q.questionText });
            if (q.userAnswer) history.push({ role: 'user', content: q.userAnswer });
            if (q.technicalId) exclude_ids.push(q.technicalId);
        });

        // Call AI to get next question with history and exclusion
        const aiResponse = await axios.post(`${AI_ENGINE_URL}/ai/get-question`, {
            interview_id: id,
            role: interview.jobRole,
            languages: JSON.parse(interview.languages || '[]'),
            skills: JSON.parse(interview.skills || '[]'),
            history: history,
            exclude_ids: exclude_ids
        });

        res.json({ question: aiResponse.data });
    } catch (error) {
        console.error('Error in /question:', error.message);
        res.status(500).json({ error: 'AI Engine communication failure: ' + error.message });
    }
});

// Submit answer
router.post('/:id/answer', async (req, res) => {
    try {
        const { id } = req.params;
        const { questionId, questionText, userAnswer } = req.body;

        const interview = await prisma.interview.findUnique({ where: { id } });
        if (!interview) return res.status(404).json({ error: 'Interview not found' });

        // Fetch history for context
        const prevQuestions = await prisma.question.findMany({
            where: { interviewId: id },
            orderBy: { createdAt: 'asc' }
        });

        const history = [];
        prevQuestions.forEach(q => {
            history.push({ role: 'assistant', content: q.questionText });
            history.push({ role: 'user', content: q.userAnswer });
        });

        // Call AI to evaluate answer
        const evaluation = await axios.post(`${AI_ENGINE_URL}/ai/evaluate-answer`, {
            interview_id: id,
            question_id: questionId, // Pass the ID for precise lookup
            question_text: questionText,
            user_answer: userAnswer,
            role: interview.jobRole,
            history: history
        });

        // Save question with its technical mapping ID
        await prisma.question.create({
            data: {
                interviewId: id,
                technicalId: questionId, // This is the ID from technical.json
                questionText,
                userAnswer,
                evaluationTier: evaluation.data.tier,
                score: evaluation.data.score,
                feedback: evaluation.data.feedback
            }
        });

        res.json({ evaluation: evaluation.data });
    } catch (error) {
        console.error('Error in /answer:', error.message);
        res.status(500).json({ error: 'Evaluation failure: ' + error.message });
    }
});

// Complete interview
router.post('/:id/complete', async (req, res) => {
    try {
        const { id } = req.params;

        // Get all questions
        const questions = await prisma.question.findMany({ where: { interviewId: id } });

        const wrongCount = questions.filter(q => q.evaluationTier === 'WRONG').length;
        const partialCount = questions.filter(q => q.evaluationTier === 'PARTIAL').length;
        const correctCount = questions.filter(q => q.evaluationTier === 'CORRECT').length;

        const totalScore = questions.length > 0
            ? Math.round((correctCount * 100 + partialCount * 60) / questions.length)
            : 0;

        await prisma.interview.update({
            where: { id },
            data: { status: 'COMPLETED', endedAt: new Date() }
        });

        const score = await prisma.score.create({
            data: {
                interviewId: id,
                totalScore,
                wrongCount,
                partialCount,
                correctCount,
                passed: totalScore >= 60
            }
        });

        res.json({ score });
    } catch (error) {
        console.error('Error in /complete:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Recommend job roles based on skills and languages
router.post('/recommend-roles', async (req, res) => {
    try {
        const { skills, languages } = req.body;

        const aiResponse = await axios.post(`${AI_ENGINE_URL}/ai/select-job-role`, {
            skills,
            languages
        });

        res.json(aiResponse.data);
    } catch (error) {
        console.error('Error in /recommend-roles:', error.message);
        res.status(500).json({ error: 'AI Engine communication failure: ' + error.message });
    }
});

module.exports = router;
