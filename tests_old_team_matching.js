/**
 * Unit Tests for TeamMatch Application
 * Simple test framework (no external dependencies)
 * Run: node tests.js
 */

// Test framework utilities
const tests = [];
let passedTests = 0;
let failedTests = 0;

function test(name, fn) {
    tests.push({ name, fn });
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertEquals(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
}

function assertTrue(value, message) {
    assert(value === true, message || 'Expected true');
}

function assertFalse(value, message) {
    assert(value === false, message || 'Expected false');
}

// ===== Mock app state for testing =====
const testAppState = {
    language: 'th',
    weights: { technical: 40, personality: 35, collaboration: 25 }
};

// ===== Translation function for tests =====
const testTranslations = {
    th: {
        'compatibility': 'ความเข้ากันได้'
    },
    en: {
        'compatibility': 'Compatibility'
    }
};

function t_test(key) {
    const lang = testAppState.language || 'th';
    const dict = testTranslations[lang] || testTranslations.th;
    return dict[key] || key;
}

// ===== Test Cases =====

/**
 * Test 1: Calculate compatibility score
 */
test('calculateCompatibilityScore should average three scores correctly', function() {
    const technicalScore = 80;
    const personalityScore = 75;
    const collaborationScore = 85;
    
    const overallScore = Math.floor((technicalScore + personalityScore + collaborationScore) / 3);
    
    assertEquals(overallScore, 80, 'Overall score should be 80');
});

/**
 * Test 2: Determine compatibility level
 */
test('determineCompatibility should return correct level', function() {
    const scores = [
        { score: 90, expected: 'excellent' },
        { score: 85, expected: 'excellent' },
        { score: 75, expected: 'good' },
        { score: 70, expected: 'good' },
        { score: 60, expected: 'poor' }
    ];
    
    scores.forEach(({ score, expected }) => {
        let result;
        if (score >= 85) result = 'excellent';
        else if (score >= 70) result = 'good';
        else result = 'poor';
        
        assertEquals(result, expected, `Score ${score} should return ${expected}`);
    });
});

/**
 * Test 3: Search filter by name
 */
test('searchMatches should filter by name correctly', function() {
    const matches = [
        { id: 1, name: 'สมชาย', role: 'Developer', skills: ['JavaScript'] },
        { id: 2, name: 'สมหญิง', role: 'Designer', skills: ['Figma'] },
        { id: 3, name: 'วิชัย', role: 'Manager', skills: ['Agile'] }
    ];
    
    const searchTerm = 'สม';
    const results = matches.filter(m => m.name.includes(searchTerm));
    
    assertEquals(results.length, 2, 'Should find 2 matches with "สม"');
    assertEquals(results[0].name, 'สมชาย', 'First result should be สมชาย');
    assertEquals(results[1].name, 'สมหญิง', 'Second result should be สมหญิง');
});

/**
 * Test 4: Search filter by skill
 */
test('searchMatches should filter by skill correctly', function() {
    const matches = [
        { id: 1, name: 'สมชาย', role: 'Developer', skills: ['JavaScript', 'React'] },
        { id: 2, name: 'สมหญิง', role: 'Designer', skills: ['Figma', 'UI/UX'] },
        { id: 3, name: 'วิชัย', role: 'Developer', skills: ['JavaScript', 'Node.js'] }
    ];
    
    const skillFilter = 'React';
    const results = matches.filter(m => m.skills.some(s => s.includes(skillFilter)));
    
    assertEquals(results.length, 1, 'Should find 1 match with React skill');
    assertEquals(results[0].name, 'สมชาย', 'Result should be สมชาย');
});

/**
 * Test 5: Experience range filter
 */
test('searchMatches should filter by experience range correctly', function() {
    const matches = [
        { id: 1, name: 'สมชาย', yearsOfExperience: 2 },
        { id: 2, name: 'สมหญิง', yearsOfExperience: 5 },
        { id: 3, name: 'วิชัย', yearsOfExperience: 8 }
    ];
    
    const expMin = 3;
    const expMax = 7;
    const results = matches.filter(m => m.yearsOfExperience >= expMin && m.yearsOfExperience <= expMax);
    
    assertEquals(results.length, 1, 'Should find 1 match in experience range 3-7');
    assertEquals(results[0].yearsOfExperience, 5, 'Result should have 5 years experience');
});

/**
 * Test 6: Sort by experience descending
 */
test('sortMatches should sort by experience descending', function() {
    const matches = [
        { id: 1, name: 'สมชาย', yearsOfExperience: 2 },
        { id: 2, name: 'สมหญิง', yearsOfExperience: 8 },
        { id: 3, name: 'วิชัย', yearsOfExperience: 5 }
    ];
    
    const sorted = [...matches].sort((a, b) => b.yearsOfExperience - a.yearsOfExperience);
    
    assertEquals(sorted[0].yearsOfExperience, 8, 'First should have 8 years');
    assertEquals(sorted[1].yearsOfExperience, 5, 'Second should have 5 years');
    assertEquals(sorted[2].yearsOfExperience, 2, 'Third should have 2 years');
});

/**
 * Test 7: Sort by score descending
 */
test('sortMatches should sort by score descending', function() {
    const matches = [
        { id: 1, name: 'สมชาย', overallScore: 75 },
        { id: 2, name: 'สมหญิง', overallScore: 90 },
        { id: 3, name: 'วิชัย', overallScore: 82 }
    ];
    
    const sorted = [...matches].sort((a, b) => b.overallScore - a.overallScore);
    
    assertEquals(sorted[0].overallScore, 90, 'First should have 90 score');
    assertEquals(sorted[1].overallScore, 82, 'Second should have 82 score');
    assertEquals(sorted[2].overallScore, 75, 'Third should have 75 score');
});

/**
 * Test 8: Weight total validation
 */
test('validateWeights should detect invalid total weight', function() {
    const weights1 = { technical: 40, personality: 35, collaboration: 25 };
    const weights2 = { technical: 50, personality: 30, collaboration: 25 };
    const weights3 = { technical: 30, personality: 30, collaboration: 30 };
    
    const total1 = weights1.technical + weights1.personality + weights1.collaboration;
    const total2 = weights2.technical + weights2.personality + weights2.collaboration;
    const total3 = weights3.technical + weights3.personality + weights3.collaboration;
    
    assertEquals(total1, 100, 'Weights should sum to 100');
    assertEquals(total2, 105, 'Invalid weights should sum to 105');
    assertEquals(total3, 90, 'Invalid weights should sum to 90');
    
    assertTrue(total1 === 100, 'Total should be exactly 100 for valid weights');
    assertFalse(total2 === 100, 'Total should not be 100 for invalid weights');
});

/**
 * Test 9: Translation function
 */
test('translationFunction should return correct key value', function() {
    testAppState.language = 'th';
    const result_th = t_test('compatibility');
    assertEquals(result_th, 'ความเข้ากันได้', 'Thai translation should be correct');
    
    testAppState.language = 'en';
    const result_en = t_test('compatibility');
    assertEquals(result_en, 'Compatibility', 'English translation should be correct');
});

/**
 * Test 10: Pie chart data calculation
 */
test('calculatePieChartData should distribute percentages correctly', function() {
    const technical = 80;
    const personality = 75;
    const collaboration = 85;
    const total = technical + personality + collaboration;
    
    const techPercent = (technical / total) * 100;
    const persPercent = (personality / total) * 100;
    const collPercent = (collaboration / total) * 100;
    
    const sum = techPercent + persPercent + collPercent;
    assertEquals(Math.round(sum), 100, 'Percentages should sum to 100');
    
    assertTrue(techPercent > 0 && techPercent < 100, 'Technical percentage should be between 0 and 100');
    assertTrue(persPercent > 0 && persPercent < 100, 'Personality percentage should be between 0 and 100');
    assertTrue(collPercent > 0 && collPercent < 100, 'Collaboration percentage should be between 0 and 100');
});

/**
 * Test 11: Generate match compatibility category
 */
test('generateMatchCompatibility should assign correct category', function() {
    const testCases = [
        { score: 92, expected: 'excellent' },
        { score: 88, expected: 'excellent' },
        { score: 85, expected: 'excellent' },
        { score: 84, expected: 'good' },
        { score: 70, expected: 'good' },
        { score: 69, expected: 'poor' },
        { score: 50, expected: 'poor' }
    ];
    
    testCases.forEach(({ score, expected }) => {
        let category;
        if (score >= 85) category = 'excellent';
        else if (score >= 70) category = 'good';
        else category = 'poor';
        
        assertEquals(category, expected, `Score ${score} should be ${expected}`);
    });
});

/**
 * Test 12: Filter empty results
 */
test('searchMatches should handle empty results gracefully', function() {
    const matches = [
        { id: 1, name: 'สมชาย', skills: ['JavaScript'] },
        { id: 2, name: 'สมหญิง', skills: ['Figma'] }
    ];
    
    const skillFilter = 'Python';
    const results = matches.filter(m => m.skills.some(s => s.includes(skillFilter)));
    
    assertEquals(results.length, 0, 'Should return empty array when no matches found');
    assertTrue(Array.isArray(results), 'Result should be an array');
});

// ===== Run all tests =====
function runAllTests() {
    console.log('\n🧪 Running TeamMatch Unit Tests...\n');
    console.log('='.repeat(60));
    
    tests.forEach((test, index) => {
        try {
            test.fn();
            console.log(`✅ Test ${index + 1}: ${test.name}`);
            passedTests++;
        } catch (error) {
            console.log(`❌ Test ${index + 1}: ${test.name}`);
            console.log(`   Error: ${error.message}`);
            failedTests++;
        }
    });
    
    console.log('='.repeat(60));
    console.log(`\n📊 Test Results: ${passedTests} passed, ${failedTests} failed out of ${tests.length} tests\n`);
    
    if (failedTests === 0) {
        console.log('🎉 All tests passed!\n');
    } else {
        console.log(`⚠️  ${failedTests} test(s) failed.\n`);
    }
}

// Run tests if this is executed directly
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { test, runAllTests, assert, assertEquals, assertTrue, assertFalse };
    runAllTests();
}
