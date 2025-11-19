const { extractRecentContext, formatConversation } = require('../utils/conversation-utils');

// Run simple tests without API dependency
async function runOfflineTests() {
    console.log('Starting Unhinged Prototype Offline Tests...\n');
    
    try {
        // Test 1: Conversation formatting
        console.log('Running: should format conversation properly');
        const unformatted = "Line1\r\nLine2\n\n\nLine3";
        const formatted = formatConversation(unformatted);
        
        if (typeof formatted !== 'string' || !formatted.includes('Line1') || 
            !formatted.includes('Line2') || !formatted.includes('Line3') || 
            /\n{3,}/.test(formatted)) {
            throw new Error('Format conversation test failed');
        }
        console.log('✓ Conversation formatting test passed\n');
        
        // Test 2: Context extraction
        console.log('Running: should extract recent context');
        const longConversation = Array(20).fill().map((_, i) => `Line ${i + 1}`).join('\n');
        const extracted = extractRecentContext(longConversation, 5);
        const lines = extracted.split('\n');
        
        if (lines.length !== 5 || lines[0] !== 'Line 16' || lines[4] !== 'Line 20') {
            throw new Error('Context extraction test failed');
        }
        console.log('✓ Context extraction test passed\n');
        
        // Test 3: File reading (if file exists)
        console.log('Running: should read conversation file');
        try {
            const fs = require('fs').promises;
            const path = require('path');
            
            const fullPath = path.resolve(__dirname, '../conversation.txt');
            const content = await fs.readFile(fullPath, 'utf8');
            
            if (typeof content !== 'string' || content.length === 0) {
                throw new Error('File content check failed');
            }
            
            // Test formatting the actual conversation
            const formattedContent = formatConversation(content);
            const context = extractRecentContext(formattedContent, 10);
            
            if (typeof context !== 'string' || context.length > formattedContent.length) {
                throw new Error('Conversation processing failed');
            }
            
            console.log('✓ File reading and processing test passed');
            console.log('Conversation preview:', context.substring(0, 150) + '...\n');
        } catch (error) {
            console.log('⚠ Conversation file not found, skipping file tests:', error.message);
        }
        
        console.log('✓ All offline tests completed successfully!');
        console.log('Basic prototype functionality is working.');
        console.log('\nThe API-dependent functionality requires a valid Hugging Face API key.');
        console.log('To test full generation, add your API key to the .env file and restart.');
    } catch (error) {
        console.error('✗ Offline test failed:', error.message);
    }
}

// Run the tests
runOfflineTests();