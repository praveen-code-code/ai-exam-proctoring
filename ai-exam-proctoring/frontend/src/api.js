import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const startExam = (examData) => api.post('/start-exam', examData);
export const submitAnswer = (answerData) => api.post('/submit-answer', answerData);
export const getExamResults = (candidateId) => api.get(`/exam-results/${candidateId}`);
export const getAnalytics = () => api.get('/analytics');
