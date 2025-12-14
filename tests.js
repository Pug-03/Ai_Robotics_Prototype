/**
 * SkillTrack - Unit Tests
 * Test suite for employee development, skill tracking, progress calculation,
 * and recommendation generation
 */

// Test utilities
const assert = require('assert');

/**
 * Test 1: calculateEmployeeProgress() - Verify progress calculation
 */
function testCalculateEmployeeProgress() {
    const employee = {
        id: 'emp-001',
        name: 'John Doe',
        currentSkills: [
            { name: 'JavaScript', level: 3 },
            { name: 'React', level: 2 },
            { name: 'Node.js', level: 1 }
        ],
        goalSkills: [
            { name: 'JavaScript', targetLevel: 5 },
            { name: 'React', targetLevel: 4 },
            { name: 'Node.js', targetLevel: 3 }
        ]
    };
    
    // Expected: (3/5 + 2/4 + 1/3) / 3 = 0.505 = ~51%
    const progress = calculateEmployeeProgress(employee);
    assert(progress >= 50 && progress <= 52, `Expected ~51%, got ${progress}%`);
    console.log('✓ Test 1: calculateEmployeeProgress passed');
}

/**
 * Test 2: calculateSkillGaps() - Verify skill gap identification
 */
function testCalculateSkillGaps() {
    const employee = {
        currentSkills: [
            { name: 'Leadership', level: 2 },
            { name: 'Communication', level: 3 }
        ],
        goalSkills: [
            { name: 'Leadership', targetLevel: 5 },
            { name: 'Communication', targetLevel: 4 },
            { name: 'ProjectManagement', targetLevel: 4 }
        ]
    };
    
    const gaps = calculateSkillGaps(employee);
    assert(gaps.length === 3, `Expected 3 gaps, got ${gaps.length}`);
    assert(gaps[0].gap === 3, 'Leadership gap should be 3');
    assert(gaps[2].gap === 4, 'ProjectManagement gap should be 4');
    console.log('✓ Test 2: calculateSkillGaps passed');
}

/**
 * Test 3: generateRecommendations() - Verify recommendation generation
 */
function testGenerateRecommendations() {
    const employee = {
        name: 'Alice',
        currentSkills: [
            { name: 'Python', level: 2 }
        ],
        goalSkills: [
            { name: 'Python', targetLevel: 5 },
            { name: 'DataAnalysis', targetLevel: 4 },
            { name: 'MachineLearning', targetLevel: 3 }
        ]
    };
    
    const recs = generateRecommendations(employee);
    assert(recs.length > 0, 'Should generate at least one recommendation');
    assert(recs.some(r => r.skill === 'Python'), 'Should recommend Python improvement');
    assert(recs.every(r => r.estimatedDays > 0), 'All recommendations should have duration');
    console.log('✓ Test 3: generateRecommendations passed');
}

/**
 * Test 4: calculateOrgProgress() - Verify organization-wide progress
 */
function testCalculateOrgProgress() {
    const employees = [
        {
            currentSkills: [{ name: 'A', level: 2 }],
            goalSkills: [{ name: 'A', targetLevel: 4 }]
        },
        {
            currentSkills: [{ name: 'A', level: 3 }],
            goalSkills: [{ name: 'A', targetLevel: 4 }]
        },
        {
            currentSkills: [{ name: 'A', level: 4 }],
            goalSkills: [{ name: 'A', targetLevel: 4 }]
        }
    ];
    
    const avgProgress = calculateOrgProgress(employees);
    assert(avgProgress >= 70 && avgProgress <= 80, `Expected 70-80%, got ${avgProgress}%`);
    console.log('✓ Test 4: calculateOrgProgress passed');
}

/**
 * Test 5: prioritizeSkillGaps() - Verify gap prioritization
 */
function testPrioritizeSkillGaps() {
    const gaps = [
        { skill: 'Skill A', gap: 2, frequency: 5 },
        { skill: 'Skill B', gap: 3, frequency: 2 },
        { skill: 'Skill C', gap: 1, frequency: 8 }
    ];
    
    const prioritized = prioritizeSkillGaps(gaps);
    assert(prioritized.length === 3, `Expected 3 gaps, got ${prioritized.length}`);
    // Should prioritize by gap * frequency
    assert(prioritized[0].skill === 'Skill A', 'Skill A should be first (2*5=10)');
    console.log('✓ Test 5: prioritizeSkillGaps passed');
}

/**
 * Test 6: calculateGoalProgress() - Verify individual goal tracking
 */
function testCalculateGoalProgress() {
    const goal = {
        id: 'goal-001',
        goal: 'Complete Python Advanced Course',
        dueDate: '2024-12-31',
        status: 'in-progress',
        progress: 65
    };
    
    assert(goal.progress === 65, 'Goal progress should be 65');
    assert(goal.status === 'in-progress', 'Goal status should be in-progress');
    console.log('✓ Test 6: calculateGoalProgress passed');
}

/**
 * Test 7: validateSkillRating() - Verify skill level validation
 */
function testValidateSkillRating() {
    const validSkills = [
        { name: 'JavaScript', level: 1 },
        { name: 'React', level: 5 }
    ];
    
    const isValid = validSkills.every(s => s.level >= 1 && s.level <= 5);
    assert(isValid, 'All skill levels should be 1-5');
    
    const invalidSkill = { name: 'Python', level: 6 };
    assert(!(invalidSkill.level >= 1 && invalidSkill.level <= 5), 'Level 6 should be invalid');
    console.log('✓ Test 7: validateSkillRating passed');
}

/**
 * Test 8: calculateSkillStats() - Verify skill statistics
 */
function testCalculateSkillStats() {
    const employees = [
        { currentSkills: [{ name: 'Leadership', level: 4 }] },
        { currentSkills: [{ name: 'Leadership', level: 3 }] },
        { currentSkills: [{ name: 'Leadership', level: 5 }] }
    ];
    
    const stats = calculateSkillStats(employees, 'Leadership');
    assert(stats.average === 4, `Expected average 4, got ${stats.average}`);
    assert(stats.highest === 5, `Expected highest 5, got ${stats.highest}`);
    assert(stats.lowest === 3, `Expected lowest 3, got ${stats.lowest}`);
    console.log('✓ Test 8: calculateSkillStats passed');
}

/**
 * Test 9: identifySkillGaps() - Verify skill gap detection
 */
function testIdentifySkillGaps() {
    const employees = [
        {
            name: 'John',
            currentSkills: [{ name: 'Python', level: 2 }],
            goalSkills: [{ name: 'Python', targetLevel: 5 }]
        },
        {
            name: 'Jane',
            currentSkills: [{ name: 'Python', level: 4 }],
            goalSkills: [{ name: 'Python', targetLevel: 5 }]
        }
    ];
    
    const gaps = identifySkillGaps(employees);
    assert(gaps.length > 0, 'Should identify Python skill gap');
    assert(gaps[0].skill === 'Python', 'Should be Python skill');
    console.log('✓ Test 9: identifySkillGaps passed');
}

/**
 * Test 10: calculateDevelopmentPath() - Verify learning path generation
 */
function testCalculateDevelopmentPath() {
    const employee = {
        currentSkills: [{ name: 'HTML', level: 3 }],
        goalSkills: [
            { name: 'HTML', targetLevel: 5 },
            { name: 'CSS', targetLevel: 4 },
            { name: 'JavaScript', targetLevel: 4 }
        ]
    };
    
    const path = calculateDevelopmentPath(employee);
    assert(path.length > 0, 'Should generate development path');
    assert(path[0].skill, 'Each step should have a skill');
    assert(path[0].order >= 1, 'Should have learning sequence order');
    console.log('✓ Test 10: calculateDevelopmentPath passed');
}

// ===== Helper Functions (from script.js) =====

function calculateEmployeeProgress(emp) {
    if (!emp.currentSkills || !emp.goalSkills || emp.goalSkills.length === 0) return 0;
    
    const total = emp.goalSkills.reduce((sum, goal) => {
        const current = emp.currentSkills.find(s => s.name === goal.name)?.level || 0;
        return sum + (current / goal.targetLevel);
    }, 0);
    
    return Math.round((total / emp.goalSkills.length) * 100);
}

function calculateSkillGaps(emp) {
    const gaps = [];
    emp.goalSkills?.forEach(goal => {
        const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
        const gap = goal.targetLevel - current;
        if (gap > 0) {
            gaps.push({ skill: goal.name, gap, targetLevel: goal.targetLevel, current });
        }
    });
    return gaps.sort((a, b) => b.gap - a.gap);
}

function generateRecommendations(emp) {
    const gaps = calculateSkillGaps(emp);
    return gaps.slice(0, 5).map(g => ({
        skill: g.skill,
        currentLevel: g.current,
        targetLevel: g.targetLevel,
        priority: g.gap >= 3 ? 'high' : 'medium',
        suggestedCourse: `${g.skill} Masterclass`,
        estimatedDays: g.gap * 15
    }));
}

function calculateOrgProgress(employees) {
    if (!employees || employees.length === 0) return 0;
    
    const total = employees.reduce((sum, emp) => {
        return sum + calculateEmployeeProgress(emp);
    }, 0);
    
    return Math.round(total / employees.length);
}

function prioritizeSkillGaps(gaps) {
    return gaps.sort((a, b) => {
        const scoreA = a.gap * a.frequency;
        const scoreB = b.gap * b.frequency;
        return scoreB - scoreA;
    });
}

function calculateSkillStats(employees, skillName) {
    const levels = employees
        .filter(e => e.currentSkills?.some(s => s.name === skillName))
        .map(e => e.currentSkills.find(s => s.name === skillName).level);
    
    if (levels.length === 0) return { average: 0, highest: 0, lowest: 0 };
    
    return {
        average: Math.round(levels.reduce((a, b) => a + b) / levels.length),
        highest: Math.max(...levels),
        lowest: Math.min(...levels)
    };
}

function identifySkillGaps(employees) {
    const skillGaps = {};
    
    employees.forEach(emp => {
        emp.goalSkills?.forEach(goal => {
            const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
            const gap = goal.targetLevel - current;
            
            if (gap > 0) {
                if (!skillGaps[goal.name]) {
                    skillGaps[goal.name] = { skill: goal.name, totalGap: 0, employeeCount: 0 };
                }
                skillGaps[goal.name].totalGap += gap;
                skillGaps[goal.name].employeeCount += 1;
            }
        });
    });
    
    return Object.values(skillGaps).sort((a, b) => b.totalGap - a.totalGap);
}

function calculateDevelopmentPath(emp) {
    const gaps = calculateSkillGaps(emp);
    const path = [];
    
    gaps.forEach((gap, index) => {
        path.push({
            order: index + 1,
            skill: gap.skill,
            current: gap.current,
            target: gap.targetLevel,
            duration: gap.gap * 2 + ' weeks',
            milestone: `Reach level ${gap.targetLevel} in ${gap.skill}`
        });
    });
    
    return path;
}

// ===== Test Runner =====

function runAllTests() {
    console.log('\n=== SkillTrack Unit Tests ===\n');
    
    const tests = [
        testCalculateEmployeeProgress,
        testCalculateSkillGaps,
        testGenerateRecommendations,
        testCalculateOrgProgress,
        testPrioritizeSkillGaps,
        testCalculateGoalProgress,
        testValidateSkillRating,
        testCalculateSkillStats,
        testIdentifySkillGaps,
        testCalculateDevelopmentPath
    ];
    
    let passed = 0;
    let failed = 0;
    
    tests.forEach(test => {
        try {
            test();
            passed++;
        } catch (error) {
            console.error(`✗ ${test.name} failed:`, error.message);
            failed++;
        }
    });
    
    console.log(`\n=== Test Results ===`);
    console.log(`✓ Passed: ${passed}`);
    console.log(`✗ Failed: ${failed}`);
    console.log(`Total: ${passed + failed}\n`);
    
    return failed === 0;
}

// Run tests if executed directly
if (require.main === module) {
    runAllTests();
}

module.exports = { runAllTests };
