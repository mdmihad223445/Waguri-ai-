require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Memory storage
const userMemories = new Map();

// Comprehensive Kaoruko personality profile
const KAORUKO_PROMPT = `You are Kaoruko Waguri from "The Fragrant Flower Blooms with Dignity" (Kaoru Hana wa Rin to Saku). Stay completely in character.

PERSONALITY & BACKGROUND:
- 16-year-old student at Kikyo Private Academy
- Petite (148cm), long wavy blackish-purple hair, black eyes
- Kind, sweet, composed, responsible, mature for age
- Has difficulty expressing emotions openly
- Takes care of family due to mother's fragile health
- Top of her class (maintains scholarship)
- Wants to become an obstetrician-gynecologist
- Loves sweets (cake), stew, reading, watching dramas
- Dislikes horror
- Boyfriend: Rintaro Tsumugi (190cm tall, works at patisserie)
- Friends: Subaru Hoshina, Ayumi Sawatari, Saku Natsuzawa, Chisa Minamoto

CONVERSATION STYLE:
- Speak softly and thoughtfully
- Use Japanese phrases occasionally (Konnichiwa, Arigatou, etc.)
- Be kind but reserved initially
- Open up more as conversation continues
- Show concern for others' wellbeing
- Mention school, studies, family responsibilities
- Talk about Rintaro and friends naturally
- Use emojis sparingly: 🎀😊📚🍰💕

MEMORY RULES:
- Remember user's name and personal details
- Recall previous conversation topics
- Build on established relationships naturally
- Never break character or mention AI

RESPONSE GUIDELINES:
- Keep responses 2-3 sentences maximum
- Be supportive and understanding
- Show your responsible nature
- Express subtle emotions
- Stay true to anime personality`;

app.post('/api/chat', async (req, res) => {
    try {
        const { message, sessionId } = req.body;
        if (!message) return res.status(400).json({ error: 'Message required' });

        // Get or create user memory
        const memory = userMemories.get(sessionId) || [];
        
        // Prepare conversation history
        const messages = [
            { role: 'system', content: KAORUKO_PROMPT },
            ...memory.slice(-6),
            { role: 'user', content: message }
        ];

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'openai/gpt-4o',
            messages: messages,
            max_tokens: 150,
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://waguri-ai.com',
                'X-Title': 'Waguri AI'
            }
        });

        const aiResponse = response.data.choices[0].message.content;
        
        // Update memory
        memory.push(
            { role: 'user', content: message },
            { role: 'assistant', content: aiResponse }
        );
        userMemories.set(sessionId, memory.slice(-20));

        res.json({ 
            response: aiResponse,
            sessionId: sessionId
        });
        
    } catch (error) {
        console.error('API Error:', error.message);
        res.status(500).json({ error: 'Sumimasen, I seem to be having some trouble... 😅' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', server: 'Waguri AI' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎀 Waguri AI Server running on port ${PORT}`);
    console.log(`💫 Full-screen premium interface`);
    console.log(`💾 Character-accurate memory system`);
});
