// Simple in-memory user storage for the prototype
// In production, this would connect to a real database

let users = [
    {
        id: 1,
        username: 'demo',
        email: 'demo@unhinged.ai',
        password: '$2b$10$8K1p/a0dUMg5F4C7L8Y9uOFY.rJxQGvLx0n3JZ0JZ0JZ0JZ0JZ0JZ', // 'password' (hashed for demo)
        createdAt: new Date().toISOString()
    }
];

// In a real application, you would use a proper database
// For the prototype, we'll use this simple in-memory storage

class User {
    constructor(id, username, email, password) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password; // Should be hashed in real implementation
        this.createdAt = new Date().toISOString();
    }

    // Find user by username
    static findByUsername(username) {
        return users.find(user => user.username === username);
    }

    // Find user by email
    static findByEmail(email) {
        return users.find(user => user.email === email);
    }

    // Find user by ID
    static findById(id) {
        return users.find(user => user.id === parseInt(id));
    }

    // Create new user
    static create(userData) {
        const existingUser = this.findByUsername(userData.username) || this.findByEmail(userData.email);
        if (existingUser) {
            throw new Error('User with this username or email already exists');
        }

        const newUser = new User(
            users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            userData.username,
            userData.email,
            userData.password // In real app, this should be hashed
        );

        users.push(newUser);
        return newUser;
    }

    // Update user
    static update(id, updateData) {
        const userIndex = users.findIndex(user => user.id === parseInt(id));
        if (userIndex === -1) return null;

        users[userIndex] = { ...users[userIndex], ...updateData };
        return users[userIndex];
    }

    // Delete user
    static delete(id) {
        const userIndex = users.findIndex(user => user.id === parseInt(id));
        if (userIndex === -1) return false;

        users.splice(userIndex, 1);
        return true;
    }

    // Get all users (for admin purposes)
    static getAll() {
        return users;
    }
}

module.exports = User;