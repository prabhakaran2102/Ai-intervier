const axios = require('axios');

const BASE_URL = 'http://127.0.0.1:3000/api';
const userId = "8f13baec-7e5c-450b-a7dc-ad49d0adca61"; // From our db check

async function test() {
    try {
        console.log('Testing /interviews/start...');
        const startRes = await axios.post(`${BASE_URL}/interviews/start`, {
            userId,
            languages: ['python'],
            skills: ['React'],
            jobRole: 'Software Engineer'
        });
        const interviewId = startRes.data.interview.id;
        console.log('Interview started:', interviewId);

        console.log('Testing /interviews/:id/question...');
        const qRes = await axios.post(`${BASE_URL}/interviews/${interviewId}/question`, {});
        const question = qRes.data.question;
        console.log('Got question:', question.text);

        console.log('Testing /interviews/:id/answer...');
        await axios.post(`${BASE_URL}/interviews/${interviewId}/answer`, {
            questionId: question.id,
            questionText: question.text,
            userAnswer: 'I am not sure.'
        });
        console.log('Answer submitted.');

        console.log('Testing /interviews/:id/complete...');
        const completeRes = await axios.post(`${BASE_URL}/interviews/${interviewId}/complete`);
        console.log('Interview completed. Score:', completeRes.data.score.totalScore);

    } catch (error) {
        console.error('Test failed:', error.response?.data || error.message);
    }
}

test();
