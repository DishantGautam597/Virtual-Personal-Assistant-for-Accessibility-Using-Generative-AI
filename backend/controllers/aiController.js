const { GoogleGenAI } = require('@google/genai');
const Conversation = require('../models/Conversation');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const getAIResponse = async (req, res) => {
    try {
        const { message } = req.body;
        const userId = req.user.id;
        
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
             return res.status(503).json({ error: 'Gemini API Key is not configured. Please add it to your .env file.' });
        }

        // Fetch conversation history
        let conversation = await Conversation.findOne({ userId }).sort({ updatedAt: -1 });
        if (!conversation) {
            conversation = new Conversation({ userId, messages: [] });
        }

        // Get last 10 messages for context
        const recentMessages = conversation.messages.slice(-10);

        // Build conversation history for prompt
        let conversationHistory = '';
        recentMessages.forEach(msg => {
            conversationHistory += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
        });

        const systemPrompt = `You are OmniAssist, a friendly and helpful AI assistant with a warm, approachable personality. You remember our ongoing conversations and can handle partial instructions naturally. Communicate in a human-like, conversational tone that's engaging and supportive.

Keep responses concise (under 3 sentences usually) for easy speaking via Text-to-Speech, but maintain warmth and context awareness.

${conversationHistory}User: ${message}
Assistant:`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: systemPrompt
        });

        const aiResponse = response.text;

        // Save messages to conversation
        conversation.messages.push({ role: 'user', content: message });
        conversation.messages.push({ role: 'assistant', content: aiResponse });
        conversation.updatedAt = new Date();
        await conversation.save();

        res.json({ response: aiResponse });
    } catch (error) {
        console.error('Error generating AI response:', error);
        res.status(500).json({ error: 'Failed to generate AI response' });
    }
};

module.exports = {
    getAIResponse
};
