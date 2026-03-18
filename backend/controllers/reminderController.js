const Reminder = require('../models/Reminder');

const getReminders = async (req, res) => {
    try {
        const userId = req.user.id;
        const reminders = await Reminder.find({ userId }).sort({ createdAt: -1 });
        res.json(reminders);
    } catch (error) {
        console.error('Error fetching reminders:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createReminder = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ message: 'Reminder text is required' });
        }
        
        const userId = req.user.id;
        const newReminder = new Reminder({ userId, text });
        await newReminder.save();
        
        res.status(201).json(newReminder);
    } catch (error) {
        console.error('Error creating reminder:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getReminders,
    createReminder
};
