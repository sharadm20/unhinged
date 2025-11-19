const fs = require('fs').promises;
const path = require('path');

/**
 * Read conversation from file
 * @param {string} filePath - Path to the conversation file
 * @returns {Promise<string>} The conversation content
 */
async function readConversationFile(filePath) {
    try {
        const fullPath = path.resolve(__dirname, '..', filePath);
        const content = await fs.readFile(fullPath, 'utf8');
        return content;
    } catch (error) {
        console.error('Error reading conversation file:', error);
        throw new Error(`Failed to read conversation file: ${error.message}`);
    }
}

/**
 * Extract the most recent part of a conversation for context
 * @param {string} conversation - Full conversation text
 * @param {number} maxLines - Maximum lines to include in context
 * @returns {string} Extracted conversation context
 */
function extractRecentContext(conversation, maxLines = 10) {
    const lines = conversation.split('\n');
    if (lines.length <= maxLines) {
        return conversation;
    }
    
    // Return the last maxLines
    return lines.slice(-maxLines).join('\n');
}

/**
 * Format conversation for better model understanding
 * @param {string} conversation - Raw conversation text
 * @returns {string} Formatted conversation
 */
function formatConversation(conversation) {
    // Clean up the conversation for better model processing
    return conversation
        .replace(/\r\n/g, '\n') // Normalize line endings
        .replace(/\n{3,}/g, '\n\n') // Remove excessive blank lines
        .trim();
}

module.exports = {
    readConversationFile,
    extractRecentContext,
    formatConversation
};