document.addEventListener('DOMContentLoaded', () => {
    const pages = {
        'page-1': document.getElementById('page-1'),
        'page-2': document.getElementById('page-2'),
        'page-3': document.getElementById('page-3')
    };

    const startInterviewBtn = document.getElementById('start-interview-btn');
    const interviewForm = document.getElementById('interview-form');
    const experienceSelect = document.getElementById('experience-type');
    const experiencedFields = document.querySelectorAll('.experienced-only');
    const resumeInput = document.getElementById('resume');
    const fileError = document.getElementById('file-error');
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-answer-btn');

    // Store conversation history to provide context to the AI
    let conversationHistory = [];
    let userProfile = {};

    // Page Transition Logic
    function showPage(pageId) {
        for (let id in pages) {
            pages[id].classList.remove('active');
        }
        pages[pageId].classList.add('active');
    }

    startInterviewBtn.addEventListener('click', () => {
        showPage('page-2');
    });

    // Form Validation and State Management
    experienceSelect.addEventListener('change', () => {
        const isExperienced = experienceSelect.value === 'Experienced';
        experiencedFields.forEach(field => {
            field.style.display = isExperienced ? 'block' : 'none';
            field.querySelector('input').required = isExperienced;
        });
    });

    resumeInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.size > 1 * 1024 * 1024) { // 1MB in bytes
            fileError.textContent = 'File size exceeds 1MB limit.';
            resumeInput.value = ''; // Clear the input
        } else {
            fileError.textContent = '';
        }
    });

    interviewForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (resumeInput.files[0] && resumeInput.files[0].size > 1 * 1024 * 1024) {
            alert('Please fix the form errors before submitting.');
            return;
        }

        userProfile = {
            name: document.getElementById('name').value,
            jobPosition: document.getElementById('job-position').value,
            industry: document.getElementById('industry').value,
            experienceType: experienceSelect.value,
        };
        
        document.getElementById('candidate-name').textContent = userProfile.name;

        // Immediately start the interview by asking the first question
        const initialPrompt = `You are a professional and concise AI interviewer for a ${userProfile.jobPosition} role in the ${userProfile.industry} industry. The candidate's name is ${userProfile.name}, and they are a ${userProfile.experienceType}. Start the interview with a welcoming greeting and a relevant first question.`;
        
        fetchAIResponse(initialPrompt);
        showPage('page-3');
    });

    // AI Chatbot Interaction
    sendBtn.addEventListener('click', () => {
        const userText = userInput.value.trim();
        if (userText === '') return;

        // Add user message to chat box
        addUserMessage(userText);
        
        // Add a "typing" message from the bot
        const botTypingDiv = addBotMessage("AI is thinking...");

        // Construct the full prompt for the AI, including context
        const fullPrompt = `You are a professional AI interviewer for a ${userProfile.jobPosition} role. The candidate's name is ${userProfile.name}, and they are a ${userProfile.experienceType}. Here is the conversation so far:\n${conversationHistory.map(entry => `${entry.role}: ${entry.content}`).join('\n')}\nCandidate: ${userText}\n\nYour response should be a new question. Do not provide feedback or evaluation.`;

        fetchAIResponse(fullPrompt, botTypingDiv);
    });

    function fetchAIResponse(prompt, typingIndicator = null) {
        fetch('http://127.0.0.1:5000/get-ai-response', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt })
        })
        .then(response => response.json())
        .then(data => {
            if (typingIndicator) {
                chatBox.removeChild(typingIndicator);
            }

            if (data.ai_response) {
                addBotMessage(data.ai_response);
                // Update conversation history
                conversationHistory.push({ role: 'user', content: userInput.value.trim() });
                conversationHistory.push({ role: 'assistant', content: data.ai_response });
            } else {
                addBotMessage("Sorry, I encountered an error. Please try again.");
            }
        })
        .catch(error => {
            if (typingIndicator) {
                chatBox.removeChild(typingIndicator);
            }
            console.error('Error fetching AI response:', error);
            addBotMessage("Sorry, I am unable to connect to the interview service. Please check your connection.");
        });
    }

    function addUserMessage(text) {
        const userMsgDiv = document.createElement('div');
        userMsgDiv.classList.add('message', 'user-message');
        userMsgDiv.innerHTML = `<p>${text}</p>`;
        chatBox.appendChild(userMsgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        userInput.value = '';
    }

    function addBotMessage(text) {
        const botMsgDiv = document.createElement('div');
        botMsgDiv.classList.add('message', 'bot-message');
        botMsgDiv.innerHTML = `<p>${text}</p>`;
        chatBox.appendChild(botMsgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        return botMsgDiv;
    }
});