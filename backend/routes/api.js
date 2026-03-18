const express = require('express');
const router = express.Router();
const { getReminders, createReminder } = require('../controllers/reminderController');
const { getAIResponse } = require('../controllers/aiController');

// Reminder Routes
router.get('/reminders', getReminders);
router.post('/reminders', createReminder);

// AI Chat Route
router.post('/chat', getAIResponse);

module.exports = router;
