const express = require('express');
const bcrypt = require('bcryptjs'); // For password hashing
const router = express.Router();

const User = require('../models/user');
const { generateToken } = require('../utils/auth');

// Simple password validation helper
function validatePassword(password) {
    // Password must be at least 6 characters
    return password && password.length >= 6;
}

// Registration endpoint
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ 
                error: 'Username, email, and password are required' 
            });
        }

        // Validate password strength
        if (!validatePassword(password)) {
            return res.status(400).json({ 
                error: 'Password must be at least 6 characters long' 
            });
        }

        // Check if user already exists
        if (User.findByUsername(username) || User.findByEmail(email)) {
            return res.status(409).json({ 
                error: 'User with this username or email already exists' 
            });
        }

        // In a real application, we would hash the password
        // For the prototype, we'll use bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = User.create({
            username,
            email,
            password: hashedPassword
        });

        // Generate JWT token
        const token = generateToken({
            id: newUser.id,
            username: newUser.username,
            email: newUser.email
        });

        // Return success response with token
        res.status(201).json({ 
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed', details: error.message });
    }
});

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({ 
                error: 'Username and password are required' 
            });
        }

        // Find user by username
        const user = User.findByUsername(username);
        if (!user) {
            return res.status(401).json({ 
                error: 'Invalid username or password' 
            });
        }

        // In a real application, we would compare hashed passwords
        // For the prototype, we'll use bcrypt to compare
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                error: 'Invalid username or password' 
            });
        }

        // Generate JWT token
        const token = generateToken({
            id: user.id,
            username: user.username,
            email: user.email
        });

        // Return success response with token
        res.json({ 
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// Logout endpoint (client-side token removal is sufficient for JWT)
router.post('/logout', (req, res) => {
    res.json({ message: 'Logged out successfully' });
});

// Get current user info (protected route)
router.get('/me', (req, res) => {
    // This route will be protected by middleware in the main server file
    res.json({ 
        user: req.user 
    });
});

module.exports = router;