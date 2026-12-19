const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Get user's scores
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const interviews = await prisma.interview.findMany({
            where: { userId, status: 'COMPLETED' },
            include: { score: true },
            orderBy: { startedAt: 'desc' }
        });

        res.json({ interviews });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get specific score
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const score = await prisma.score.findUnique({
            where: { id },
            include: { interview: true }
        });

        res.json({ score });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
