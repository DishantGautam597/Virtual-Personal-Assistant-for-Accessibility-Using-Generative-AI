// API Base URL
const API_URL = 'http://localhost:5000/api';

// DOM Elements
const micBtn = document.getElementById('mic-btn');
const statusIndicator = document.getElementById('status-indicator');
const chatMessages = document.getElementById('chat-messages');
const reminderList = document.getElementById('reminder-list');

// Speech Recognition & Synthesis Setup
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

let recognition;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        addMessage(transcript, 'user');
        processCommand(transcript.toLowerCase());
    };

    recognition.onspeechend = () => {
        stopListening();
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        stopListening();
        speak(`Sorry, I didn't catch that.`);
    };
} else {
    statusIndicator.innerText = "Speech Recognition Not Supported";
    micBtn.disabled = true;
    console.error("Web Speech API is not supported in this browser.");
}

// UI Helpers
function toggleListening() {
    if (isListening) {
        stopListening();
    } else {
        startListening();
    }
}

function startListening() {
    if (recognition) {
        recognition.start();
        isListening = true;
        micBtn.classList.add('active');
        statusIndicator.innerText = 'Listening...';
        statusIndicator.className = 'status-indicator listening';
    }
}

function stopListening() {
    if (recognition) {
        recognition.stop();
        isListening = false;
        micBtn.classList.remove('active');
        statusIndicator.innerText = 'Idle';
        statusIndicator.className = 'status-indicator';
    }
}

function speak(text) {
    if (synth.speaking) {
        console.error('speechSynthesis.speaking');
        return;
    }
    
    statusIndicator.innerText = 'Speaking...';
    statusIndicator.className = 'status-indicator speaking';
    addMessage(text, 'assistant');
    
    const utterThis = new SpeechSynthesisUtterance(text);
    
    utterThis.onend = function (event) {
        statusIndicator.innerText = 'Idle';
        statusIndicator.className = 'status-indicator';
    };
    
    utterThis.onerror = function (event) {
        console.error('SpeechSynthesisUtterance.onerror');
        statusIndicator.innerText = 'Idle';
        statusIndicator.className = 'status-indicator';
    };

    // Selecting a nice voice if available
    const voices = synth.getVoices();
    const preferredVoice = voices.find(voice => voice.name.includes('Google') || voice.lang === 'en-US');
    if (preferredVoice) {
        utterThis.voice = preferredVoice;
    }

    synth.speak(utterThis);
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    messageDiv.innerHTML = `<div class="message-content">${text}</div>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll to bottom
}

function formatDate(dateString) {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// API Calls
async function loadReminders() {
    try {
        const response = await fetch(`${API_URL}/reminders`);
        const reminders = await response.json();
        
        reminderList.innerHTML = '';
        if (reminders.length === 0) {
            reminderList.innerHTML = '<li><span class="reminder-text" style="color:var(--text-muted)">No reminders found.</span></li>';
            return;
        }

        reminders.forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="reminder-text">${reminder.text}</span>
                <span class="reminder-time">${formatDate(reminder.createdAt)}</span>
            `;
            reminderList.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading reminders:', error);
    }
}

async function saveReminder(text) {
    try {
        const response = await fetch(`${API_URL}/reminders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        if (response.ok) {
            speak("Reminder saved successfully.");
            loadReminders(); // Refresh the list
        } else {
            speak("Sorry, I could not save the reminder.");
        }
    } catch (error) {
        console.error('Error saving reminder:', error);
        speak("Server error. Could not connect to the backend.");
    }
}

// Command Processing
function processCommand(command) {
    command = command.trim();
    
    if (command.includes('open google')) {
        speak("Opening Google...");
        window.open('https://www.google.com', '_blank');
    } 
    else if (command.includes('open youtube')) {
        speak("Opening YouTube...");
        window.open('https://www.youtube.com', '_blank');
    }
    else if (command.includes('open camera')) {
        speak("Opening camera...");
        window.open('microsoft.windows.camera:', '_self');
    }
    else if (command.includes('search')) {
        // Find the index of "search" and extract the query
        const queryIndex = command.indexOf('search') + 6;
        const query = command.substring(queryIndex).trim();
        speak(`Searching for ${query}...`);
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
    }
    else if (command.includes('what time is it') || command.includes('show time')) {
        const timeString = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        speak(`The time is ${timeString}`);
    }
    else if (command.includes('what date is it') || command.includes('show date')) {
        const dateString = new Date().toLocaleDateString();
        speak(`Today's date is ${dateString}`);
    }
    else if (command.includes('set reminder for') || command.includes('remind me to')) {
        let reminderText = "";
        if (command.includes('set reminder for')) {
            reminderText = command.substring(command.indexOf('set reminder for') + 16).trim();
        } else {
            reminderText = command.substring(command.indexOf('remind me to') + 12).trim();
        }
        
        if (reminderText) {
            saveReminder(reminderText);
        } else {
            speak("What should the reminder be about?");
        }
    }
    else {
        // Fallback to Generative AI for unhandled commands
        askAI(command);
    }
}

async function askAI(query) {
    speak("Let me think...");
    
    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: query })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            speak(data.response);
        } else {
            console.error('AI Error:', data.error);
            speak("I'm sorry, I'm having trouble connecting to my AI brain right now. Please make sure the API key is configured.");
        }
    } catch (error) {
        console.error('Error fetching AI response:', error);
        speak("Server error. Could not connect to the AI backend.");
    }
}

// Event Listeners
micBtn.addEventListener('click', toggleListening);

// Initial Load
window.addEventListener('load', () => {
    // Need to initialize voices
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => {};
    }
    loadReminders();
});
