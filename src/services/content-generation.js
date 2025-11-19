const { HfInference } = require('@huggingface/inference');

// Initialize Hugging Face inference client
const hf = new HfInference(process.env.HUGGING_FACE_API_KEY);

/**
 * Generate content based on the specified scenario type
 * @param {string} prompt - User's input prompt
 * @param {string} scenarioType - Type of content to generate (roleplay, story, etc.)
 * @returns {Promise<string>} Generated content
 */
async function generateContent(prompt, scenarioType = 'story') {
    // Define different prompt templates based on scenario type
    const promptTemplates = {
        roleplay: `You are an AI assistant specialized in immersive roleplaying experiences. Create a vivid, engaging roleplay scenario based on: "${prompt}". Include descriptive narrative, character dialogue, and environmental details. For mature content appropriate for adult audiences only. Content must not promote illegal activities, harm to individuals, or violate applicable laws. Format as a conversation or scene description:`,

        story: `You are a creative writing assistant. Generate a compelling story based on: "${prompt}". Include well-developed characters, setting, plot, and narrative flow. For mature content appropriate for adult audiences only. Content must not promote illegal activities, harm to individuals, or violate applicable laws.`,

        worldbuilding: `You are a worldbuilding expert. Create detailed worldbuilding content based on: "${prompt}". Include geography, cultures, magic systems, politics, and societal structures. For mature content appropriate for adult audiences only. Content must not promote illegal activities, harm to individuals, or violate applicable laws.`,

        document: `Analyze this document or concept: "${prompt}". Provide insights, summaries, or interpretations as appropriate for academic or analytical purposes. For mature content appropriate for adult audiences only. Content must not promote illegal activities, harm to individuals, or violate applicable laws.`
    };

    // Use the appropriate template or a default one
    const fullPrompt = promptTemplates[scenarioType] || promptTemplates.story;

    try {
        // Use the recommended uncensored model
        const response = await hf.textGeneration({
            model: 'DavidAU/OpenAi-GPT-oss-20b-abliterated-uncensored-NEO-Imatrix-gguf',
            inputs: fullPrompt,
            parameters: {
                max_new_tokens: 300,
                temperature: 0.8,
                repetition_penalty: 1.2,
                top_p: 0.9,
                top_k: 50,
                return_full_text: false // Only return the generated part
            }
        });

        // Extract and return the generated text
        return response.generated_text.trim();
    } catch (error) {
        console.error('Error in content generation:', error);
        
        // Fallback to a different model if the uncensored model fails
        try {
            console.log('Falling back to alternative model...');
            const response = await hf.textGeneration({
                model: 'gpt2', // Fallback to gpt2 if the uncensored model fails
                inputs: fullPrompt,
                parameters: {
                    max_new_tokens: 300,
                    temperature: 0.8,
                    repetition_penalty: 1.2,
                    top_p: 0.9,
                    top_k: 50,
                    return_full_text: false
                }
            });

            return response.generated_text.trim();
        } catch (fallbackError) {
            console.error('Fallback model also failed:', fallbackError);
            throw new Error(`Content generation failed: ${error.message}`);
        }
    }
}

/**
 * Continue a conversation based on existing context
 * @param {string} context - Previous conversation context
 * @param {string} nextPrompt - The next prompt to continue the conversation
 * @returns {Promise<string>} Generated continuation
 */
async function continueConversation(context, nextPrompt = '') {
    // Create a prompt that asks the model to continue the conversation naturally
    const fullPrompt = `${context}\n\nContinue this conversation naturally: ${nextPrompt || ''}`;
    
    try {
        const response = await hf.textGeneration({
            model: 'DavidAU/OpenAi-GPT-oss-20b-abliterated-uncensored-NEO-Imatrix-gguf',
            inputs: fullPrompt,
            parameters: {
                max_new_tokens: 200,
                temperature: 0.85,
                repetition_penalty: 1.1,
                top_p: 0.92,
                top_k: 60,
                return_full_text: false
            }
        });

        return response.generated_text.trim();
    } catch (error) {
        console.error('Error in conversation continuation:', error);
        
        // Fallback conversation continuation
        try {
            console.log('Falling back to alternative model for conversation...');
            const response = await hf.textGeneration({
                model: 'gpt2',
                inputs: fullPrompt,
                parameters: {
                    max_new_tokens: 200,
                    temperature: 0.8,
                    repetition_penalty: 1.1,
                    top_p: 0.9,
                    top_k: 50,
                    return_full_text: false
                }
            });

            return response.generated_text.trim();
        } catch (fallbackError) {
            console.error('Fallback model also failed for conversation:', fallbackError);
            throw new Error(`Conversation continuation failed: ${error.message}`);
        }
    }
}

/**
 * Enhanced content generation with context awareness
 * @param {string} prompt - User's input prompt
 * @param {string} scenarioType - Type of content to generate
 * @param {string} context - Previous conversation context (optional)
 * @returns {Promise<string>} Generated content
 */
async function generateContentWithContext(prompt, scenarioType = 'story', context = '') {
    // Combine context and prompt if context is provided
    const fullPrompt = context ? `${context}\n\nUser: ${prompt}` : prompt;

    return await generateContent(fullPrompt, scenarioType);
}

module.exports = {
    generateContent,
    generateContentWithContext,
    continueConversation
};