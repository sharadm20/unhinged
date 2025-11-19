const express = require('express');
const cors = require('cors');
const path = require('path');
const { checkAuth } = require('../utils/auth'); // Import the auth middleware
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Use auth middleware for checking user status on all routes
app.use(checkAuth);

// Serve login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// Serve the main HTML file
app.get('/', (req, res) => {
    // If user is not authenticated, redirect to login
    if (!req.user) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Import and use API routes
const authRoutes = require('../api/auth');
const apiRoutes = require('../api/text-interaction');

// Public routes (no authentication required for these specific endpoints)
app.use('/api/auth', authRoutes);

// Protected routes (require authentication)
// We'll apply auth middleware to text interaction routes
app.use('/api', require('../utils/auth').authenticateToken, apiRoutes);

// Simple test endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Unhinged API is running' });
});

// Default route to redirect to login if not authenticated
app.get('*', (req, res) => {
    if (!req.user && !req.url.startsWith('/api/')) {
        res.redirect('/login');
    } else if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
    }
});

app.listen(PORT, () => {
    console.log(`Unhinged server is running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to access the application`);
});