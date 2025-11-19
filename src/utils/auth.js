const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'unhinged_default_secret_key';

// Middleware to check if user is authenticated
function authenticateToken(req, res, next) {
    // Check for token in header, query params, or cookies
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        // Redirect to login if requesting a protected resource
        if (req.url.startsWith('/api/') && req.url !== '/api/auth/login' && req.url !== '/api/auth/register') {
            return res.status(401).json({ error: 'Access denied. No token provided.', redirect: '/login' });
        }
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    jwt.verify(token, secret, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token.' });
        }
        
        req.user = user;
        next();
    });
}

// Generate JWT token for user
function generateToken(user) {
    return jwt.sign(
        { id: user.id, username: user.username, email: user.email },
        secret,
        { expiresIn: '24h' }  // Token expires in 24 hours
    );
}

// Simple middleware to check if user is authenticated for frontend routes
function checkAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
        jwt.verify(token, secret, (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    
    next();
}

module.exports = {
    authenticateToken,
    generateToken,
    checkAuth
};