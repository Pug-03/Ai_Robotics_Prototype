/**
 * TeamMatch Mock Backend API Server
 * Simple Express.js server for storing users, teams, and matches
 * 
 * Installation:
 *   npm install express cors body-parser
 * 
 * Run:
 *   node server.js
 * 
 * Server will run on http://localhost:3000
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// In-memory database (you can replace with actual DB)
let users = [];
let teams = [];
let matches = [];

// Helper function to generate ID
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// ===== API Endpoints =====

/**
 * POST /api/auth/register
 * Register a new user
 */
app.post('/api/auth/register', (req, res) => {
    const { fullname, nickname, email, phone, password } = req.body;
    
    // Validation
    if (!fullname || !nickname) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Check if user already exists
    if (users.find(u => u.email === email || u.phone === phone)) {
        return res.status(409).json({ error: 'User already exists' });
    }
    
    const newUser = {
        id: generateId(),
        fullname,
        nickname,
        email,
        phone,
        password: password, // In production, hash this!
        verified: false,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user: {
            id: newUser.id,
            nickname: newUser.nickname,
            email: newUser.email
        }
    });
});

/**
 * POST /api/auth/login
 * Login user
 */
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate simple token (in production, use JWT)
    const token = generateId();
    
    res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
            id: user.id,
            nickname: user.nickname,
            email: user.email
        }
    });
});

/**
 * POST /api/teams/create
 * Create a new team profile
 */
app.post('/api/teams/create', (req, res) => {
    const { userId, mySkills, desiredSkills, personality, role, weights } = req.body;
    
    if (!userId || !mySkills || !desiredSkills) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const newTeam = {
        id: generateId(),
        userId,
        mySkills,
        desiredSkills,
        personality,
        role,
        weights,
        createdAt: new Date().toISOString()
    };
    
    teams.push(newTeam);
    
    res.status(201).json({
        success: true,
        message: 'Team created successfully',
        team: newTeam
    });
});

/**
 * GET /api/teams/:userId
 * Get user's team profile
 */
app.get('/api/teams/:userId', (req, res) => {
    const { userId } = req.params;
    const userTeam = teams.find(t => t.userId === userId);
    
    if (!userTeam) {
        return res.status(404).json({ error: 'Team not found' });
    }
    
    res.json({
        success: true,
        team: userTeam
    });
});

/**
 * POST /api/matches
 * Generate and store matches
 */
app.post('/api/matches', (req, res) => {
    const { teamId, matchData } = req.body;
    
    if (!teamId || !matchData) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Store matches (in production, calculate based on algorithm)
    const newMatches = {
        id: generateId(),
        teamId,
        matches: matchData,
        generatedAt: new Date().toISOString()
    };
    
    matches.push(newMatches);
    
    res.status(201).json({
        success: true,
        message: 'Matches generated successfully',
        matches: newMatches
    });
});

/**
 * GET /api/matches/:teamId
 * Get matches for a team
 */
app.get('/api/matches/:teamId', (req, res) => {
    const { teamId } = req.params;
    const teamMatches = matches.find(m => m.teamId === teamId);
    
    if (!teamMatches) {
        return res.status(404).json({ error: 'No matches found' });
    }
    
    res.json({
        success: true,
        matches: teamMatches.matches
    });
});

/**
 * GET /api/users
 * Get all users (for admin/testing)
 */
app.get('/api/users', (req, res) => {
    res.json({
        success: true,
        count: users.length,
        users: users.map(u => ({
            id: u.id,
            nickname: u.nickname,
            email: u.email,
            createdAt: u.createdAt
        }))
    });
});

/**
 * POST /api/verify-code
 * Verify email/phone code
 */
app.post('/api/verify-code', (req, res) => {
    const { email, code } = req.body;
    
    if (!email || !code) {
        return res.status(400).json({ error: 'Email and code required' });
    }
    
    const user = users.find(u => u.email === email);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    // In production, verify actual code from database
    // For demo, accept any code
    user.verified = true;
    
    res.json({
        success: true,
        message: 'Email verified successfully',
        verified: true
    });
});

/**
 * DELETE /api/users/:userId
 * Delete user account
 */
app.delete('/api/users/:userId', (req, res) => {
    const { userId } = req.params;
    
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const deletedUser = users.splice(userIndex, 1)[0];
    
    // Also delete their teams and matches
    teams = teams.filter(t => t.userId !== userId);
    matches = matches.filter(m => !teams.some(t => t.id === m.teamId));
    
    res.json({
        success: true,
        message: 'User deleted successfully'
    });
});

/**
 * GET /api/health
 * Health check
 */
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'API is running',
        timestamp: new Date().toISOString(),
        users: users.length,
        teams: teams.length,
        matches: matches.length
    });
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 TeamMatch API Server');
    console.log('='.repeat(60));
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📝 API Documentation:`);
    console.log(`   POST   /api/auth/register - Register new user`);
    console.log(`   POST   /api/auth/login - Login user`);
    console.log(`   POST   /api/auth/verify-code - Verify email/phone`);
    console.log(`   POST   /api/teams/create - Create team profile`);
    console.log(`   GET    /api/teams/:userId - Get team profile`);
    console.log(`   POST   /api/matches - Create matches`);
    console.log(`   GET    /api/matches/:teamId - Get matches`);
    console.log(`   GET    /api/users - Get all users`);
    console.log(`   DELETE /api/users/:userId - Delete user`);
    console.log(`   GET    /api/health - Health check`);
    console.log(`\n📊 In-Memory Database:`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Teams: ${teams.length}`);
    console.log(`   Matches: ${matches.length}`);
    console.log('='.repeat(60) + '\n');
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n📤 Server shutting down gracefully...');
    process.exit(0);
});
