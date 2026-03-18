# OmniAssist AI - Intelligent Voice Assistant

A functional prototype for a voice-enabled AI assistant MVP with contextual understanding and friendly interactions.

## Features
- Voice command recognition using Web Speech API
- Conversational text-to-speech responses
- Contextual conversation memory (remembers ongoing chats)
- Friendly, human-like AI responses
- Basic system commands (open google, open youtube, search [query], show time, show date)
- Task/Reminder feature stored in MongoDB
- Clean, modern chat-style interface
- Powered by Google Gemini AI

## Prerequisites
- **Node.js**: Make sure Node.js is installed on your machine.
- **MongoDB**: Make sure MongoDB is installed and running locally on port 27017.
- **Google Gemini API Key**: Obtain an API key from [Google AI Studio](https://makersuite.google.com/app/apikey).

## Step-by-step Run Instructions

1. **Start MongoDB**: 
   Ensure your local MongoDB instance is running. You can usually start it via a service manager or by running `mongod` in a terminal.
   *(The app connects to `mongodb://localhost:27017/omniassist` by default).*

2. **Open Terminal**: 
   Navigate to the project directory:
   ```bash
   cd c:\Users\Maxro\Documents\New folder\OmniAssist
   ```

3. **Install Dependencies** (If not already installed):
   ```bash
   npm install
   ```

4. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your configuration values (do **not** commit this file):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/omniassist
   GEMINI_API_KEY=your_api_key_here
   ```

5. **Start the Server**:
   ```bash
   npm start
   ```
   You should see:
   > Server running on http://localhost:5000
   > MongoDB connected successfully

6. **Open the Application**:
   Open a web browser (Chrome or Edge recommended for Web Speech API support) and go to:
   [http://localhost:5000](http://localhost:5000)

## Example Commands to Test
1. Click the **microphone** button. When it turns red, speak:
2. "Open YouTube"
3. "Search latest AI news"
4. "What time is it?"
5. "Show date"
6. "Set a reminder for my meeting tomorrow"
7. "What's the weather like?" (handled by AI)
8. "Tell me a joke" (handled by AI)

The AI remembers the conversation context, so you can have natural follow-up interactions!

## File Structure Overview
- `frontend/` - Contains HTML, CSS, JS for the user interface.
- `backend/` - Contains server logic, router endpoints, and MongoDB schemas.
- `database/` - Database connection settings.
- `server.js` - Main entry point connecting backend to frontend.
