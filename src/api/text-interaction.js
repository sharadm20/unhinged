const express = require('express');
const router = express.Router();
const { generateContent, continueConversation } = require('../services/content-generation');
const { readConversationFile, extractRecentContext, formatConversation } = require('../utils/conversation-utils');

// Text generation endpoint
router.post('/generate', async (req, res) => {
    try {
        const { prompt, scenarioType } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        // Generate content using the service
        const generatedContent = await generateContent(prompt, scenarioType);

        res.json({ 
            success: true, 
            content: generatedContent,
            prompt: prompt,
            scenarioType: scenarioType
        });
    } catch (error) {
        console.error('Error generating content:', error);
        res.status(500).json({ 
            error: 'Failed to generate content',
            message: error.message 
        });
    }
});

// Conversation continuation endpoint
router.post('/continue-conversation', async (req, res) => {
    try {
        const { filePath, nextPrompt } = req.body;

        // If filePath is provided, read the conversation from file
        let conversationContext = '';
        if (filePath) {
            conversationContext = await readConversationFile(filePath);
            conversationContext = formatConversation(conversationContext);
            // Extract only the most recent part to avoid exceeding token limits
            conversationContext = extractRecentContext(conversationContext, 15);
        }

        if (!conversationContext) {
            return res.status(400).json({ error: 'Either conversation context or file path is required' });
        }

        // Continue the conversation
        const continuation = await continueConversation(conversationContext, nextPrompt);

        res.json({ 
            success: true, 
            continuation,
            context: conversationContext,
            nextPrompt: nextPrompt || ''
        });
    } catch (error) {
        console.error('Error continuing conversation:', error);
        res.status(500).json({ 
            error: 'Failed to continue conversation',
            message: error.message 
        });
    }
});

// Simple test endpoint for the text interaction API
router.get('/test', (req, res) => {
    res.json({ 
        message: 'Text interaction API is working',
        supportedTypes: ['roleplay', 'story', 'worldbuilding', 'document']
    });
});

module.exports = router;