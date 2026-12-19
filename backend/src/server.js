const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth.routes');
const interviewRoutes = require('./routes/interview.routes');
const scoreRoutes = require('./routes/score.routes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request Logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (req.method === 'POST') console.log('Body:', req.body);
    next();
});

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'InterviBot API is running 🚀',
        endpoints: {
            auth: '/api/auth',
            interviews: '/api/interviews',
            scores: '/api/scores'
        }
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/scores', scoreRoutes);

app.listen(PORT, '127.0.0.1', () => {
    console.log(`✅ InterviBot Backend running on http://127.0.0.1:${PORT}`);
});
