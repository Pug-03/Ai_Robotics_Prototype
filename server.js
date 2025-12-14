/**
 * SkillTrack - Employee Development Platform Backend
 * Express.js server with API endpoints for organization management,
 * employee skills, development plans, and progress tracking
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// ===== In-Memory Database =====
let organizations = [];
let employees = [];
let skills = [];
let goals = [];
let progress = [];
let users = [];

// Helper function
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// ===== Authentication Endpoints =====

/**
 * POST /api/auth/login
 * Login user with email and password
 */
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Missing email or password' });
    }
    
    // Find user
    let user = users.find(u => u.email === email);
    
    if (!user) {
        // Create demo user
        user = {
            id: generateId(),
            email,
            password,
            name: 'Demo User',
            role: 'admin',
            organizationId: 'org-demo'
        };
        users.push(user);
    }
    
    res.json({
        success: true,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            organizationId: user.organizationId
        }
    });
});

// ===== Organization Endpoints =====

/**
 * GET /api/organizations/:orgId
 * Get organization details
 */
app.get('/api/organizations/:orgId', (req, res) => {
    const org = organizations.find(o => o.id === req.params.orgId);
    
    if (!org) {
        return res.status(404).json({ error: 'Organization not found' });
    }
    
    res.json(org);
});

/**
 * POST /api/organizations
 * Create new organization
 */
app.post('/api/organizations', (req, res) => {
    const { name, industry, size } = req.body;
    
    const newOrg = {
        id: generateId(),
        name,
        industry,
        size,
        createdAt: new Date().toISOString()
    };
    
    organizations.push(newOrg);
    res.status(201).json(newOrg);
});

/**
 * PUT /api/organizations/:orgId
 * Update organization
 */
app.put('/api/organizations/:orgId', (req, res) => {
    const org = organizations.find(o => o.id === req.params.orgId);
    if (!org) return res.status(404).json({ error: 'Not found' });
    
    Object.assign(org, req.body);
    res.json(org);
});

// ===== Employee Endpoints =====

/**
 * GET /api/organizations/:orgId/employees
 * Get all employees in organization
 */
app.get('/api/organizations/:orgId/employees', (req, res) => {
    const empList = employees.filter(e => e.organizationId === req.params.orgId);
    res.json(empList);
});

/**
 * GET /api/employees/:empId
 * Get employee details
 */
app.get('/api/employees/:empId', (req, res) => {
    const emp = employees.find(e => e.id === req.params.empId);
    if (!emp) return res.status(404).json({ error: 'Employee not found' });
    res.json(emp);
});

/**
 * POST /api/employees
 * Create new employee
 */
app.post('/api/employees', (req, res) => {
    const { name, role, department, organizationId, email } = req.body;
    
    const newEmp = {
        id: generateId(),
        name,
        role,
        department,
        organizationId,
        email,
        joinDate: new Date().toISOString().split('T')[0],
        experience: 0,
        currentSkills: [],
        goalSkills: [],
        createdAt: new Date().toISOString()
    };
    
    employees.push(newEmp);
    res.status(201).json(newEmp);
});

// ===== Skills Endpoints =====

/**
 * POST /api/employees/:empId/skills
 * Add/update employee skills
 */
app.post('/api/employees/:empId/skills', (req, res) => {
    const { currentSkills, goalSkills } = req.body;
    const emp = employees.find(e => e.id === req.params.empId);
    
    if (!emp) return res.status(404).json({ error: 'Employee not found' });
    
    if (currentSkills) emp.currentSkills = currentSkills;
    if (goalSkills) emp.goalSkills = goalSkills;
    
    res.json(emp);
});

/**
 * GET /api/organizations/:orgId/skills-matrix
 * Get skills matrix for organization
 */
app.get('/api/organizations/:orgId/skills-matrix', (req, res) => {
    const orgEmps = employees.filter(e => e.organizationId === req.params.orgId);
    
    const skillMatrix = {};
    orgEmps.forEach(emp => {
        emp.currentSkills?.forEach(skill => {
            if (!skillMatrix[skill.name]) {
                skillMatrix[skill.name] = [];
            }
            skillMatrix[skill.name].push({
                employee: emp.name,
                level: skill.level
            });
        });
    });
    
    res.json(skillMatrix);
});

/**
 * GET /api/organizations/:orgId/skill-gaps
 * Get skill gaps analysis
 */
app.get('/api/organizations/:orgId/skill-gaps', (req, res) => {
    const orgEmps = employees.filter(e => e.organizationId === req.params.orgId);
    
    const gaps = {};
    orgEmps.forEach(emp => {
        emp.goalSkills?.forEach(goal => {
            const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
            const gap = goal.targetLevel - current;
            
            if (gap > 0) {
                gaps[goal.name] = (gaps[goal.name] || 0) + gap;
            }
        });
    });
    
    res.json(Object.entries(gaps)
        .map(([skill, gap]) => ({ skill, gap }))
        .sort((a, b) => b.gap - a.gap));
});

// ===== Goals Endpoints =====

/**
 * POST /api/employees/:empId/goals
 * Create goal for employee
 */
app.post('/api/employees/:empId/goals', (req, res) => {
    const { goal, priority, dueDate } = req.body;
    
    const newGoal = {
        id: generateId(),
        employeeId: req.params.empId,
        goal,
        priority,
        dueDate,
        status: 'not-started',
        progress: 0,
        createdAt: new Date().toISOString()
    };
    
    goals.push(newGoal);
    res.status(201).json(newGoal);
});

/**
 * GET /api/employees/:empId/goals
 * Get employee goals
 */
app.get('/api/employees/:empId/goals', (req, res) => {
    const empGoals = goals.filter(g => g.employeeId === req.params.empId);
    res.json(empGoals);
});

/**
 * PUT /api/goals/:goalId
 * Update goal progress
 */
app.put('/api/goals/:goalId', (req, res) => {
    const goal = goals.find(g => g.id === req.params.goalId);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });
    
    Object.assign(goal, req.body);
    res.json(goal);
});

// ===== Progress Tracking Endpoints =====

/**
 * POST /api/employees/:empId/progress
 * Record skill progress
 */
app.post('/api/employees/:empId/progress', (req, res) => {
    const { skill, newLevel, milestone } = req.body;
    
    const newProgress = {
        id: generateId(),
        employeeId: req.params.empId,
        skill,
        newLevel,
        milestone,
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
    };
    
    progress.push(newProgress);
    
    // Update employee's current skill level
    const emp = employees.find(e => e.id === req.params.empId);
    if (emp) {
        const skillIdx = emp.currentSkills.findIndex(s => s.name === skill);
        if (skillIdx >= 0) {
            emp.currentSkills[skillIdx].level = newLevel;
        } else {
            emp.currentSkills.push({ name: skill, level: newLevel });
        }
    }
    
    res.status(201).json(newProgress);
});

/**
 * GET /api/employees/:empId/progress
 * Get employee progress history
 */
app.get('/api/employees/:empId/progress', (req, res) => {
    const empProgress = progress.filter(p => p.employeeId === req.params.empId);
    res.json(empProgress);
});

// ===== Analytics Endpoints =====

/**
 * GET /api/organizations/:orgId/analytics
 * Get organization analytics
 */
app.get('/api/organizations/:orgId/analytics', (req, res) => {
    const orgEmps = employees.filter(e => e.organizationId === req.params.orgId);
    
    const avgProgress = orgEmps.length > 0
        ? orgEmps.reduce((sum, emp) => {
            const current = emp.currentSkills?.length || 0;
            const target = emp.goalSkills?.length || 0;
            return sum + (target > 0 ? (current / target) * 100 : 0);
        }, 0) / orgEmps.length
        : 0;
    
    const completedGoals = goals.filter(g => 
        orgEmps.some(e => e.id === g.employeeId) && g.status === 'completed'
    ).length;
    
    res.json({
        totalEmployees: orgEmps.length,
        averageProgress: Math.round(avgProgress),
        completedGoals: completedGoals,
        totalGoals: goals.filter(g => 
            orgEmps.some(e => e.id === g.employeeId)
        ).length
    });
});

/**
 * GET /api/employees/:empId/recommendations
 * Get personalized development recommendations
 */
app.get('/api/employees/:empId/recommendations', (req, res) => {
    const emp = employees.find(e => e.id === req.params.empId);
    if (!emp) return res.status(404).json({ error: 'Employee not found' });
    
    const gaps = emp.goalSkills?.filter(goal => {
        const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
        return current < goal.targetLevel;
    }) || [];
    
    const recommendations = gaps.slice(0, 5).map(gap => ({
        id: generateId(),
        skill: gap.name,
        targetLevel: gap.targetLevel,
        currentLevel: emp.currentSkills?.find(s => s.name === gap.name)?.level || 0,
        priority: 'high',
        suggestedCourse: `${gap.name} Masterclass`,
        estimatedDays: 30
    }));
    
    res.json(recommendations);
});

// ===== Server Start =====
app.listen(PORT, () => {
    console.log(`SkillTrack Server running at http://localhost:${PORT}`);
    console.log('API endpoints ready for organization management, employee tracking, and skill development');
});

module.exports = app;
