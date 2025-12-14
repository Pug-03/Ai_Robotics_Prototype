/* ===== Application State ===== */
const appState = {
    currentPage: 'login',
    language: 'th',
    currentUser: null,
    organization: null,
    employees: [],
    currentEmployee: null,
    skills: [],
    goals: [],
    teams: []
};

/* ===== Page Navigation ===== */
function showPage(pageId) {
    const current = document.querySelector('.page.active');
    const target = document.getElementById(pageId);
    if (!target) return;
    if (current === target) return;

    // Fade out current
    if (current) {
        current.classList.add('page-exit');
        current.style.transition = 'opacity 0.25s ease-out, transform 0.25s ease-out';
        current.style.opacity = '0';
        current.style.transform = 'translateY(8px)';
    }

    setTimeout(() => {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active', 'page-exit'));
        target.classList.add('active');
        target.style.opacity = '0';
        target.style.transform = 'translateY(8px)';
        target.style.transition = 'opacity 0.3s ease-in, transform 0.3s ease-in';
        // force reflow
        void target.offsetWidth;
        target.style.opacity = '1';
        target.style.transform = 'translateY(0)';
        appState.currentPage = pageId;

        // Cleanup transform and transition after animation to restore proper stacking context
        // and allow position: fixed children to work relative to viewport
        setTimeout(() => {
            target.style.transform = '';
            target.style.transition = '';
        }, 350);

        // Force instant scroll to top
        window.scrollTo({ top: 0, behavior: 'auto' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
    }, 220);
}

/* ===== Authentication ===== */
let isLoginInProgress = false;

document.getElementById('login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    // Prevent double submission
    if (isLoginInProgress) return;
    isLoginInProgress = true;

    const loginBtn = e.target.querySelector('button[type="submit"]');
    const originalText = loginBtn.textContent;

    try {
        // Show loading state
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span class="spinner-mini"></span> กำลังเข้าสู่ระบบ...';

        const email = document.getElementById('login-email').value;
        const phone = document.getElementById('login-phone').value;
        const password = document.getElementById('login-password').value;

        // Validation
        if (!email || !phone || !password) {
            throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน');
        }

        // Simulate API delay
        setTimeout(() => {
            try {
                // Simulate login
                appState.currentUser = {
                    name: 'สมชาย วรรณศรี',
                    email: email,
                    phone: phone,
                    role: 'admin',
                    organization: 'บริษัท Tech Solutions Co., Ltd'
                };

                appState.organization = {
                    id: 'org-001',
                    name: 'บริษัท Tech Solutions Co., Ltd',
                    industry: 'Software Development',
                    size: 150,
                    employees: 120
                };

                // Generate sample data
                generateSampleData();

                showSuccessMessage(t('toast.loginSuccess') || 'เข้าสู่ระบบสำเร็จ');

                // Add fade out animation
                const loginPage = document.getElementById('login-page');
                loginPage.style.opacity = '0';
                loginPage.style.transition = 'opacity 0.4s ease-out';

                setTimeout(() => {
                    showPage('org-dashboard-page');
                    const dashPage = document.getElementById('org-dashboard-page');
                    dashPage.style.opacity = '0';
                    dashPage.style.transition = 'opacity 0.4s ease-in';
                    dashPage.style.display = 'flex';
                    setTimeout(() => {
                        dashPage.style.opacity = '1';
                        updateOrgDashboard();
                    }, 50);
                }, 400);
            } catch (err) {
                showErrorMessage(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
                loginBtn.disabled = false;
                loginBtn.textContent = originalText;
                isLoginInProgress = false;
            }
        }, 800);
    } catch (err) {
        showErrorMessage(err.message || 'เกิดข้อผิดพลาด');
        loginBtn.disabled = false;
        loginBtn.textContent = originalText;
        isLoginInProgress = false;
    }
});

document.getElementById('logout-btn')?.addEventListener('click', logout);
document.getElementById('logout-btn-2')?.addEventListener('click', logout);
document.getElementById('logout-btn-3')?.addEventListener('click', logout);

function logout() {
    const logoutBtn = event.target;

    // Add fade out animation
    const currentPage = document.querySelector('.page.active');
    if (currentPage) {
        currentPage.style.opacity = '0';
        currentPage.style.transition = 'opacity 0.3s ease-out';
    }

    setTimeout(() => {
        appState.currentUser = null;
        appState.organization = null;
        appState.employees = [];

        showPage('login-page');
        const loginPage = document.getElementById('login-page');
        loginPage.style.opacity = '0';
        loginPage.style.transition = 'opacity 0.3s ease-in';

        setTimeout(() => {
            loginPage.style.opacity = '1';
            showSuccessMessage(t('toast.loggedOut') || 'ออกจากระบบเรียบร้อย');
        }, 50);
    }, 300);
}

/* ===== Organization Dashboard ===== */
function updateOrgDashboard() {
    // Update user info
    if (appState.currentUser) {
        document.getElementById('user-name').innerHTML =
            `สวัสดี, <strong>${appState.currentUser.name}</strong>`;
    }

    // Update stats
    const totalEmployees = appState.employees.length;
    const avgProgress = calculateOrgProgress();
    const completedGoals = appState.goals.filter(g => g.status === 'completed').length;
    const skillGaps = calculateTotalSkillGaps();

    document.getElementById('total-employees').textContent = totalEmployees;
    document.getElementById('avg-progress').textContent = Math.round(avgProgress) + '%';
    document.getElementById('completed-goals').textContent = completedGoals;
    document.getElementById('skill-gaps').textContent = skillGaps;

    // Draw progress circle
    drawCircularProgress('org-progress-circle', 'org-progress-text', avgProgress);

    // Update employees table
    updateEmployeesTable();

    // Update teams
    updateTeamsDisplay();

    // Initialize compatibility filters
    initializeCompatibilityFilters();
    updateCompatibilityMatrix();

    // Update analytics
    updateAnalytics();
}

function updateEmployeesTable() {
    const tbody = document.getElementById('employees-tbody');
    tbody.innerHTML = '';

    appState.employees.forEach(emp => {
        const progress = calculateEmployeeProgress(emp);
        const gaps = calculateEmployeeSkillGaps(emp);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${emp.name}</td>
            <td>${emp.phone || '-'}</td>
            <td>${emp.role}</td>
            <td>${emp.department}</td>
            <td>
                <div class="progress-bar-mini">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                ${Math.round(progress)}%
            </td>
            <td>${gaps}</td>
            <td>
                ${getEmployeeStatus(emp)}
            </td>
            <td>
                <button class="btn-secondary" onclick="window.open('?empId=${emp.id}', '_blank')" title="ดูข้อมูลเต็ม">ดูข้อมูล</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Check for URL parameters on load
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const empId = urlParams.get('empId');

    if (empId) {
        // Direct link to profile
        generateSampleData(); // Ensure data exists

        // Mock login
        appState.currentUser = {
            name: 'ผู้เยี่ยมชม',
            role: 'visitor'
        };

        // Delay slightly to ensure DOM is ready
        setTimeout(() => {
            // Hide login page immediately
            document.getElementById('login-page').classList.remove('active');
            viewEmployeeProfile(empId);
        }, 100);
    }
});

function updateAnalytics() {
    // Top skills
    const skillStats = calculateSkillStats();
    const topSkills = skillStats.top.slice(0, 5);

    const topSkillsChart = document.getElementById('top-skills-chart');
    topSkillsChart.innerHTML = topSkills.map(skill => `
        <div class="bar-item">
            <span class="bar-label">${skill.name}</span>
            <div class="bar">
                <div class="bar-fill" style="width: ${(skill.count / appState.employees.length) * 100}%"></div>
            </div>
            <span class="bar-value">${skill.count}</span>
        </div>
    `).join('');

    // Skill gaps
    const gapSkills = skillStats.gaps.slice(0, 5);
    const skillGapsChart = document.getElementById('skill-gaps-chart');
    skillGapsChart.innerHTML = gapSkills.map(skill => `
        <div class="bar-item">
            <span class="bar-label">${skill.skill}</span>
            <div class="bar">
                <div class="bar-fill" style="width: ${(skill.gap / 5) * 100}%"></div>
            </div>
            <span class="bar-value">${skill.gap}</span>
        </div>
    `).join('');

    // Goals completion
    const totalGoals = appState.goals.length;
    const completed = appState.goals.filter(g => g.status === 'completed').length;
    const inProgress = appState.goals.filter(g => g.status === 'in-progress').length;

    const goalsChart = document.getElementById('goals-chart');
    goalsChart.innerHTML = `
        <div class="bar-item">
            <span class="bar-label">สำเร็จ</span>
            <div class="bar">
                <div class="bar-fill" style="width: ${(completed / totalGoals) * 100}%; background: #43e97b;"></div>
            </div>
            <span class="bar-value">${completed}</span>
        </div>
        <div class="bar-item">
            <span class="bar-label">กำลังทำ</span>
            <div class="bar">
                <div class="bar-fill" style="width: ${(inProgress / totalGoals) * 100}%; background: #fee140;"></div>
            </div>
            <span class="bar-value">${inProgress}</span>
        </div>
    `;
}

/* ===== Team Management ===== */
function updateTeamsDisplay() {
    const activeTeamsContainer = document.getElementById('active-teams');
    if (!activeTeamsContainer) return;

    activeTeamsContainer.innerHTML = appState.teams.map(team => `
        <div class="team-card">
            <div class="team-header">
                <h3>${team.name}</h3>
                <span class="team-status active">${t('teams.active')}</span>
            </div>
            <p class="team-project"><strong>${t('teams.project')}:</strong> ${team.project}</p>
            <p class="team-leader"><strong>${t('teams.leader')}:</strong> ${team.leaderName}</p>
            <div class="team-members">
                <strong>${t('teams.members')}:</strong>
                <div class="members-list">
                    ${team.members.map(memberId => {
        const member = appState.employees.find(e => e.id === memberId);
        return member ? `<span class="member-badge">${member.name}</span>` : '';
    }).join('')}
                </div>
            </div>
            <p class="team-description">${team.description}</p>
            <div class="team-actions">
                <button class="btn-secondary" onclick="viewTeamDetail('${team.id}')">${t('btn.view')}</button>
                <button class="btn-secondary" onclick="editTeam('${team.id}')">${t('btn.edit')}</button>
            </div>
        </div>
    `).join('');
}

function initializeTeamForm() {
    const leadSelect = document.getElementById('team-lead');
    if (leadSelect) {
        leadSelect.innerHTML = '<option value="">เลือกผู้นำทีม</option>' +
            appState.employees.map(emp => `<option value="${emp.id}">${emp.name}</option>`).join('');
    }

    const membersSelector = document.getElementById('team-members-selector');
    if (membersSelector) {
        membersSelector.innerHTML = appState.employees.map(emp => `
            <div class="member-checkbox">
                <input type="checkbox" id="member-${emp.id}" value="${emp.id}">
                <label for="member-${emp.id}">${emp.name} (${emp.role})</label>
            </div>
        `).join('');
    }
}

document.getElementById('create-team-btn')?.addEventListener('click', () => {
    const formSection = document.getElementById('team-creation-form-section');
    if (formSection) {
        formSection.style.display = formSection.style.display === 'none' ? 'block' : 'none';
        if (formSection.style.display === 'block') {
            initializeTeamForm();
        }
    }
});

document.getElementById('cancel-team-btn')?.addEventListener('click', () => {
    const formSection = document.getElementById('team-creation-form-section');
    if (formSection) {
        formSection.style.display = 'none';
        document.getElementById('create-team-form').reset();
    }
});

document.getElementById('create-team-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const teamName = document.getElementById('team-name').value;
    const teamProject = document.getElementById('team-project').value;
    const teamLeadId = document.getElementById('team-lead').value;
    const teamDescription = document.getElementById('team-description').value;

    const memberCheckboxes = document.querySelectorAll('#team-members-selector input[type="checkbox"]:checked');
    const members = Array.from(memberCheckboxes).map(cb => cb.value);

    if (members.length === 0) {
        showErrorMessage(t('teams.selectMembers'));
        return;
    }

    const leader = appState.employees.find(e => e.id === teamLeadId);
    if (!leader) {
        showErrorMessage(t('teams.selectLeader'));
        return;
    }

    const newTeam = {
        id: 'team-' + Date.now(),
        name: teamName,
        project: teamProject,
        leaderId: teamLeadId,
        leaderName: leader.name,
        members: members,
        description: teamDescription,
        createdDate: new Date().toISOString().split('T')[0],
        status: 'active'
    };

    appState.teams.push(newTeam);
    updateTeamsDisplay();

    showSuccessMessage(t('teams.created'));
    document.getElementById('team-creation-form-section').style.display = 'none';
    document.getElementById('create-team-form').reset();
});

function viewTeamDetail(teamId) {
    const team = appState.teams.find(t => t.id === teamId);
    if (team) {
        showSuccessMessage(`${t('teams.viewing')}: ${team.name}`);
    }
}

function editTeam(teamId) {
    const team = appState.teams.find(t => t.id === teamId);
    if (team) {
        showSuccessMessage(`${t('teams.editing')}: ${team.name}`);
    }
}

/* ===== Compatibility Analysis ===== */
function calculateCompatibility(emp1, emp2) {
    // Calculate compatibility based on:
    // 1. Complementary skills (one strong where other is weak)
    // 2. Similar department preference (or different for diversity)
    // 3. Experience level compatibility

    let compatScore = 0;
    let skillsMatch = 0;
    let experienceMatch = 0;
    let diversityScore = 0;

    // 1. Skills complementarity
    const emp1Skills = emp1.currentSkills || [];
    const emp2Skills = emp2.currentSkills || [];

    let complementary = 0;
    let overlapping = 0;

    emp1Skills.forEach(skill1 => {
        const skill2 = emp2Skills.find(s => s.name === skill1.name);
        if (skill2) {
            overlapping++;
            // High compatibility if one is strong and other is weak
            const diff = Math.abs(skill1.level - skill2.level);
            if (diff >= 2) complementary += diff * 10;
            else complementary += 5;
        } else {
            complementary += 10; // Unique skill
        }
    });

    skillsMatch = Math.min(100, (complementary / (emp1Skills.length + emp2Skills.length)) * 50 + overlapping * 5);

    // 2. Experience level compatibility
    const expDiff = Math.abs(emp1.experience - emp2.experience);
    experienceMatch = 100 - (expDiff * 10);

    // 3. Department diversity (prefer different departments for teamwork)
    diversityScore = emp1.department !== emp2.department ? 100 : 60;

    // 4. Role complementarity
    const roleCompat = (emp1.role !== emp2.role) ? 20 : 5;

    compatScore = (skillsMatch * 0.4) + (experienceMatch * 0.3) + (diversityScore * 0.2) + roleCompat;
    compatScore = Math.min(100, Math.max(0, compatScore));

    return {
        overall: Math.round(compatScore),
        skills: Math.round(skillsMatch),
        experience: Math.round(Math.max(0, experienceMatch)),
        diversity: Math.round(diversityScore),
        details: {
            complementarySkills: complementary,
            overlappingSkills: overlapping,
            experienceDiff: expDiff
        }
    };
}

function initializeCompatibilityFilters() {
    const emp1Select = document.getElementById('compat-emp1');
    const emp2Select = document.getElementById('compat-emp2');

    const options = appState.employees.map(emp =>
        `<option value="${emp.id}">${emp.name} (${emp.role})</option>`
    ).join('');

    if (emp1Select) emp1Select.innerHTML = '<option value="">-- เลือกพนักงาน --</option>' + options;
    if (emp2Select) emp2Select.innerHTML = '<option value="">-- เลือกพนักงาน --</option>' + options;
}

function analyzeCompatibilityPair() {
    const emp1Id = document.getElementById('compat-emp1').value;
    const emp2Id = document.getElementById('compat-emp2').value;

    if (!emp1Id || !emp2Id) {
        showErrorMessage(t('compatibility.selectBoth'));
        return;
    }

    if (emp1Id === emp2Id) {
        showErrorMessage(t('compatibility.selectDifferent'));
        return;
    }

    const emp1 = appState.employees.find(e => e.id === emp1Id);
    const emp2 = appState.employees.find(e => e.id === emp2Id);

    const compat = calculateCompatibility(emp1, emp2);

    // Display results
    document.getElementById('compatibility-results').style.display = 'block';
    document.getElementById('compat-score-text').textContent = compat.overall + '%';

    // Update circle
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (compat.overall / 100) * circumference;
    document.getElementById('compat-progress-circle').style.strokeDashoffset = offset;

    // Display details
    const detailsList = document.getElementById('compatibility-details-list');
    detailsList.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">${emp1.name}</span>
            <span class="detail-role">${emp1.role} - ${emp1.department}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">${emp2.name}</span>
            <span class="detail-role">${emp2.role} - ${emp2.department}</span>
        </div>
    `;

    // Display breakdown
    const breakdownDiv = document.getElementById('compatibility-breakdown');
    breakdownDiv.innerHTML = `
        <div class="breakdown-item">
            <h4 data-i18n="compatibility.skills">ทักษะ</h4>
            <div class="breakdown-bar">
                <div class="breakdown-fill" style="width: ${compat.skills}%"></div>
            </div>
            <span>${compat.skills}%</span>
        </div>
        <div class="breakdown-item">
            <h4 data-i18n="compatibility.experience">ประสบการณ์</h4>
            <div class="breakdown-bar">
                <div class="breakdown-fill" style="width: ${compat.experience}%; background: #fee140;"></div>
            </div>
            <span>${compat.experience}%</span>
        </div>
        <div class="breakdown-item">
            <h4 data-i18n="compatibility.diversity">ความหลากหลาย</h4>
            <div class="breakdown-bar">
                <div class="breakdown-fill" style="width: ${compat.diversity}%; background: #f093fb;"></div>
            </div>
            <span>${compat.diversity}%</span>
        </div>
    `;

    // Display recommendations
    const recsDiv = document.getElementById('compat-recommendations');
    let recommendations = [];

    if (compat.overall >= 80) {
        recommendations.push(`<div class="rec-card excellent">${t('compatibility.excellent')}: ${emp1.name} และ ${emp2.name} เข้ากันได้ดีมาก</div>`);
    } else if (compat.overall >= 60) {
        recommendations.push(`<div class="rec-card good">${t('compatibility.good')}: ทั้งสองจะทำงานด้วยกันได้ดี</div>`);
    } else {
        recommendations.push(`<div class="rec-card poor">${t('compatibility.poor')}: อาจต้องการประสานงานมากขึ้น</div>`);
    }

    if (compat.details.complementarySkills > 0) {
        recommendations.push(`<div class="rec-card info">${emp1.name} มีทักษะเสริมกับ ${emp2.name}</div>`);
    }

    if (compat.details.experienceDiff <= 2) {
        recommendations.push(`<div class="rec-card info">มีประสบการณ์ใกล้เคียงกัน ทำให้เข้าใจกันได้</div>`);
    }

    if (emp1.department !== emp2.department) {
        recommendations.push(`<div class="rec-card info">มาจากแผนกต่างกัน ช่วยแลกเปลี่ยนความรู้ได้ดี</div>`);
    }

    recsDiv.innerHTML = recommendations.join('');
}

function updateCompatibilityMatrix() {
    const filteredDept = document.getElementById('matrix-team-filter').value;
    const employees = filteredDept
        ? appState.employees.filter(e => e.department === filteredDept)
        : appState.employees.slice(0, 10); // Limit to 10 for readability

    const matrixDiv = document.getElementById('compatibility-matrix');

    // Create matrix header
    let html = '<div class="matrix-wrapper"><table class="compatibility-table"><thead><tr><th></th>';
    employees.forEach(emp => {
        html += `<th title="${emp.name}">${emp.name.substring(0, 8)}</th>`;
    });
    html += '</tr></thead><tbody>';

    // Fill matrix
    employees.forEach((emp1, i) => {
        html += `<tr><td class="matrix-label">${emp1.name.substring(0, 8)}</td>`;
        employees.forEach((emp2, j) => {
            if (i === j) {
                html += '<td class="same-cell">-</td>';
            } else {
                const compat = calculateCompatibility(emp1, emp2);
                const color = compat.overall >= 75 ? 'excellent' : compat.overall >= 50 ? 'good' : 'poor';
                html += `<td class="compat-cell ${color}" title="${emp1.name} & ${emp2.name}: ${compat.overall}%">${compat.overall}</td>`;
            }
        });
        html += '</tr>';
    });

    html += '</tbody></table></div>';
    matrixDiv.innerHTML = html;
}

document.getElementById('analyze-compatibility')?.addEventListener('click', analyzeCompatibilityPair);
document.getElementById('matrix-team-filter')?.addEventListener('change', updateCompatibilityMatrix);

document.getElementById('swap-employees')?.addEventListener('click', () => {
    const emp1 = document.getElementById('compat-emp1');
    const emp2 = document.getElementById('compat-emp2');
    const temp = emp1.value;
    emp1.value = emp2.value;
    emp2.value = temp;
});

document.getElementById('compat-emp1')?.addEventListener('change', () => {
    document.getElementById('compatibility-results').style.display = 'none';
});

document.getElementById('compat-emp2')?.addEventListener('change', () => {
    document.getElementById('compatibility-results').style.display = 'none';
});

/* ===== Scroll Effect for Profile Navbar ===== */
window.addEventListener('scroll', () => {
    const profilePage = document.getElementById('employee-profile-page');
    if (!profilePage || !profilePage.classList.contains('active')) return;

    const navbar = document.querySelector('.profile-navbar');
    if (window.scrollY > 20) {
        navbar?.classList.add('scrolled');
    } else {
        navbar?.classList.remove('scrolled');
    }
});

/* ===== Employee Profile ===== */
function viewEmployeeProfile(empId) {
    const emp = appState.employees.find(e => e.id === empId);
    if (!emp) return;

    appState.currentEmployee = emp;

    // Ensure data is generated if missing
    if (appState.goals.length === 0) {
        generateSampleData();
    }

    showPage('employee-profile-page');

    // Reset to default tab (Overview)
    const tabsContainer = document.querySelector('.profile-tabs');
    if (tabsContainer) {
        // Remove active class from all
        tabsContainer.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('#employee-profile-page .tab-content').forEach(content => content.classList.remove('active'));

        // Activate Overview tab
        const overviewBtn = tabsContainer.querySelector('[data-tab="overview"]');
        if (overviewBtn) overviewBtn.classList.add('active');
        const overviewContent = document.getElementById('overview-tab-profile');
        if (overviewContent) overviewContent.classList.add('active');
    }

    updateEmployeeProfile();
}

function updateEmployeeProfile() {
    const emp = appState.currentEmployee;
    if (!emp) return;

    document.getElementById('employee-avatar').textContent = emp.name.charAt(0);
    document.getElementById('employee-name').textContent = emp.name;
    document.getElementById('employee-role').textContent = emp.role;
    document.getElementById('employee-department').textContent = emp.department;
    document.getElementById('employee-join-date').textContent = emp.joinDate;
    document.getElementById('employee-experience').textContent = emp.experience + ' ปี';

    // Update Overview Tab Data
    updateOverviewTab();

}

function updateOverviewTab() {
    const emp = appState.currentEmployee;
    if (!emp) return;

    // Contact & Details
    setTextContent('emp-email', emp.email || 'user@example.com');
    setTextContent('emp-phone', emp.phone || '-');
    setTextContent('emp-dept-detail', emp.department);
    setTextContent('emp-role-detail', emp.role);
    setTextContent('emp-join-date-detail', emp.joinDate);

    // Stats
    const totalSkills = (emp.currentSkills?.length || 0);
    const avgLevel = emp.currentSkills?.length > 0
        ? (emp.currentSkills.reduce((acc, curr) => acc + curr.level, 0) / totalSkills).toFixed(1)
        : '0';
    const pendingGoals = appState.goals.filter(g => g.employeeId === emp.id && g.status !== 'completed').length;

    // Status Logic
    const hasPending = pendingGoals > 0;
    const statusText = hasPending ? 'กำลังพัฒนา' : 'พร้อมปฏิบัติงาน';
    setTextContent('emp-status-detail', statusText);

    // Calculate completion rate (mock logic based on goals)
    const empGoals = appState.goals.filter(g => g.employeeId === emp.id);
    const completedInfo = empGoals.filter(g => g.status === 'completed').length;
    const totalGoalCount = empGoals.length;
    const completionRate = totalGoalCount > 0 ? Math.round((completedInfo / totalGoalCount) * 100) : 0;

    setTextContent('stat-total-skills', totalSkills);
    setTextContent('stat-avg-level', avgLevel);
    setTextContent('stat-goals-pending', pendingGoals);
    setTextContent('stat-completion-rate', completionRate + '%');

    // Development Needs (Focus Area) in Overview Side Column
    const devNeedsContainer = document.getElementById('quick-development-needs');
    if (devNeedsContainer) {
        const needs = emp.goalSkills || [];
        if (needs.length > 0) {
            devNeedsContainer.innerHTML = needs.slice(0, 3).map(skill => `
                <div class="dev-need-item">
                    <div class="dev-need-title">
                        <span>${skill.name}</span>
                        <span class="dev-need-badge">Target: ${skill.targetLevel}</span>
                    </div>
                    <div class="dev-need-desc">ต้องการพัฒนาเพื่อยกระดับทักษะ</div>
                </div>
            `).join('');
        } else {
            devNeedsContainer.innerHTML = '<p style="color: var(--text-secondary);">ไม่มีสิ่งที่ต้องพัฒนาเร่งด่วน</p>';
        }
    }
}



function setTextContent(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}



/* ===== Employee History Tab ===== */


function viewFullProfile() {
    if (appState.tempEmployee) {
        viewEmployeeProfile(appState.tempEmployee.id);
        closeQuickHistoryModal();
    }
}

// Dev helper: smoke-test opening quick-history for all employees sequentially
function smokeTestOpenAllQuickHistory() {
    if (!Array.isArray(appState.employees) || appState.employees.length === 0) {
        console.warn('No employees to test.');
        return;
    }
    let i = 0;
    function next() {
        if (i >= appState.employees.length) {
            console.log('smokeTestOpenAllQuickHistory: done');
            return;
        }
        const id = appState.employees[i].id;
        console.log('smokeTestOpenAllQuickHistory: opening', id);
        viewQuickHistory(id);
        setTimeout(() => {
            closeQuickHistoryModal();
            i++;
            setTimeout(next, 300);
        }, 800);
    }
    next();
}
window.smokeTestOpenAllQuickHistory = smokeTestOpenAllQuickHistory;

document.getElementById('back-to-dashboard')?.addEventListener('click', () => {
    showPage('org-dashboard-page');
    updateOrgDashboard();
});

/* ===== Employee Personal Dashboard ===== */
document.getElementById('employee-dashboard-page')?.addEventListener('shown', () => {
    updatePersonalDashboard();
});

function updatePersonalDashboard() {
    const emp = appState.currentUser;
    if (!emp) return;

    document.getElementById('emp-user-name').innerHTML =
        `สวัสดี, <strong>${emp.name}</strong>`;

    // Calculate personal progress
    const progress = calculateEmployeeProgress(emp);
    const acquired = emp.currentSkills?.length || 0;
    const target = emp.goalSkills?.length || 0;
    const completedGoals = appState.goals.filter(g => g.status === 'completed').length;
    const totalGoals = appState.goals.length;

    document.getElementById('my-progress-percent').textContent = Math.round(progress) + '%';
    document.getElementById('acquired-skills').textContent = acquired;
    document.getElementById('total-target-skills').textContent = target;
    document.getElementById('my-completed-goals').textContent = completedGoals;
    document.getElementById('my-total-goals').textContent = totalGoals;

    // Next milestone
    const nextGoal = appState.goals.find(g => g.status === 'in-progress');
    document.getElementById('next-milestone').textContent = nextGoal?.goal || 'ไม่มี';

    // Skill progress
    updateMySkillProgress();

    // Goals and milestones
    updateMyGoalsMilestones();

    // Recommendations
    updateMyRecommendations();

    // Draw progress circle
    drawCircularProgress('my-progress-indicator', 'my-progress-percent', progress);
}

function updateMySkillProgress() {
    const emp = appState.currentUser;
    const list = document.getElementById('my-skill-progress-list');

    list.innerHTML = emp.goalSkills?.map(skill => {
        const current = emp.currentSkills?.find(s => s.name === skill.name)?.level || 0;
        const progress = (current / skill.targetLevel) * 100;

        return `
            <div class="skill-progress-item">
                <div class="skill-progress-header">
                    <span class="skill-progress-name">${skill.name}</span>
                    <span class="skill-progress-level">ปัจจุบัน: ${current}/${skill.targetLevel}</span>
                </div>
                <div class="skill-progress-bar">
                    <div class="skill-progress-fill" style="width: ${progress}%"></div>
                </div>
            </div>
        `;
    }).join('') || '';
}

function updateMyGoalsMilestones() {
    const emp = appState.currentUser;
    const goals = appState.goals.slice(0, 3);

    const list = document.getElementById('my-goals-milestones');
    list.innerHTML = goals.map(goal => `
        <div class="goal-item">
            <div class="goal-title">${goal.goal}</div>
            <div class="goal-meta">
                <span class="goal-priority ${goal.priority}">${goal.priority}</span>
                <span>ครบกำหนด: ${goal.dueDate}</span>
            </div>
            <div class="goal-progress">
                <div class="goal-progress-bar">
                    <div class="goal-progress-fill" style="width: ${goal.progress || 0}%"></div>
                </div>
                <span class="goal-progress-text">${goal.progress || 0}%</span>
            </div>
        </div>
    `).join('');
}

function updateMyRecommendations() {
    const emp = appState.currentUser;
    const recs = generateRecommendations(emp);

    const list = document.getElementById('my-recommendations');
    list.innerHTML = recs.map(rec => `
        <div class="recommendation-card">
            <div class="recommendation-icon">${rec.icon}</div>
            <div class="recommendation-title">${rec.title}</div>
            <div class="recommendation-desc">${rec.description}</div>
            <a href="#" class="recommendation-action">เริ่มต้นเรียนรู้</a>
        </div>
    `).join('');
}

/* ===== Tab Navigation ===== */
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;

        // Determine context
        const isProfilePage = btn.closest('.profile-tabs') !== null;

        if (isProfilePage) {
            // Profile Page Logic
            const tabsContainer = btn.closest('.profile-tabs');

            // 1. Deactivate all buttons in this specific tabs container
            tabsContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

            // 2. Deactivate all tab contents within the profile page
            const profilePage = document.getElementById('employee-profile-page');
            if (profilePage) {
                profilePage.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            }

        } else {
            // Dashboard Logic (Container based)
            const container = btn.closest('.dashboard-tabs')?.parentElement;
            if (container) {
                container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            } else {
                return; // Guard clause if no container found
            }
        }

        // Activate clicked button
        btn.classList.add('active');

        // Find and show content
        let contentId = null;

        if (btn.dataset.tab === 'employees') contentId = 'employees-tab';
        else if (btn.dataset.tab === 'overview') contentId = 'overview-tab-profile';
        else if (btn.dataset.tab === 'analytics') contentId = 'analytics-tab';
        else if (btn.dataset.tab === 'settings') contentId = 'settings-tab';
        else if (btn.dataset.tab === 'teams') contentId = 'teams-tab';
        else if (btn.dataset.tab === 'compatibility') contentId = 'compatibility-tab';

        if (contentId) {
            const content = document.getElementById(contentId);
            if (content) {
                content.classList.add('active');
            }
        }
    });
});

/* ===== Calculation Functions ===== */
function calculateOrgProgress() {
    if (appState.employees.length === 0) return 0;
    const total = appState.employees.reduce((sum, emp) =>
        sum + calculateEmployeeProgress(emp), 0);
    return total / appState.employees.length;
}

function calculateEmployeeProgress(emp) {
    const currentSkills = emp.currentSkills?.length || 0;
    const targetSkills = emp.goalSkills?.length || 0;
    if (targetSkills === 0) return 0;
    return (currentSkills / targetSkills) * 100;
}

function calculateEmployeeSkillGaps(emp) {
    return emp.goalSkills?.filter(goal => {
        const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
        return current < goal.targetLevel;
    }).length || 0;
}

function calculateTotalSkillGaps() {
    return appState.employees.reduce((sum, emp) =>
        sum + calculateEmployeeSkillGaps(emp), 0);
}

function calculateSkillStats() {
    const skillCounts = {};
    const skillGaps = {};

    appState.employees.forEach(emp => {
        emp.currentSkills?.forEach(skill => {
            skillCounts[skill.name] = (skillCounts[skill.name] || 0) + 1;
        });

        emp.goalSkills?.forEach(goal => {
            const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
            const gap = goal.targetLevel - current;
            if (gap > 0) {
                skillGaps[goal.name] = (skillGaps[goal.name] || 0) + gap;
            }
        });
    });

    return {
        top: Object.entries(skillCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count),
        gaps: Object.entries(skillGaps)
            .map(([skill, gap]) => ({ skill, gap }))
            .sort((a, b) => b.gap - a.gap)
    };
}

/* ===== Helper Functions ===== */
function getEmployeeStatus(emp) {
    // 1. Check for active goals
    const activeGoal = appState.goals.find(g => g.employeeId === emp.id && g.status === 'in-progress');
    if (activeGoal) {
        return `<span class="status-badge status-developing">🟠 กำลังพัฒนา: ${activeGoal.goal}</span>`;
    }

    // 2. Check for target skills
    if (emp.goalSkills && emp.goalSkills.length > 0) {
        // Find the one with biggest gap
        const target = emp.goalSkills.sort((a, b) => {
            const currA = emp.currentSkills.find(s => s.name === a.name)?.level || 0;
            const currB = emp.currentSkills.find(s => s.name === b.name)?.level || 0;
            return (b.targetLevel - currB) - (a.targetLevel - currA);
        })[0];
        return `<span class="status-badge status-recommendation">💡 แนะนำ: ฝึก ${target.name}</span>`;
    }

    return `<span class="status-badge status-ready">🟢 พร้อมปฏิบัติงาน</span>`;
}

/* ===== Recommendations ===== */
function generateRecommendations(emp) {
    const recommendations = [];

    // สร้างคำแนะนำเฉพาะบุคคลตามบทบาทและทักษะ
    switch (emp.id) {
        case 'emp-001': // Senior Developer (Updated)
            recommendations.push(
                { icon: '☁️', title: 'Target: Cloud Architecture', description: 'คุณตั้งเป้าไว้ที่ระดับ 4 ลองเริ่มศึกษา AWS Solution Architect Associate เพื่อปูพื้นฐาน' },
                { icon: '🏗️', title: 'Focus: System Design', description: 'เป็นเป้าหมายหลัก (ระดับ 5) ลองศึกษาจากเคสจริงของระบบ Scale ใหญ่ๆ เช่น Netflix/Uber' },
                { icon: '👥', title: 'Role: Team Leadership', description: 'จากประสบการณ์ Tech Lead ล่าสุด แนะนำให้ลองจัด Knowledge Sharing Session ในทีม' }
            );
            break;

        case 'emp-002': // Lead UI/UX Designer (Updated)
            recommendations.push(
                { icon: '🎨', title: 'Target: Design Systems', description: 'คุณกำลังดูแล Design System กลาง ลองศึกษาเรื่อง Governance Model เพิ่มเติม' },
                { icon: '📊', title: 'Focus: Data-Driven Design', description: 'ลองนำ A/B Testing Tool มาใช้จริงกับโปรเจกต์ปัจจุบันเพื่อวัดผลการออกแบบ' },
                { icon: '💻', title: 'Skill: Frontend Basics', description: 'การรู้ React จะช่วยให้คุยกับ Dev รู้เรื่องขึ้น ลองคอร์ส "React for Designers"' }
            );
            break;

        case 'emp-003': // Senior Project Manager (Updated)
            recommendations.push(
                { icon: '📈', title: 'Target: Financial Analysis', description: 'เป้าหมายระดับ 3 ลองขอ Shadowing ทีมการเงินเพื่อดูวิธีการทำ Budgeting ของจริง' },
                { icon: '🚀', title: 'Focus: Program Management', description: 'ดูแล Portfolio ใหญ่ขึ้น ลองศึกษา Framework อย่าง MSP หรือ PgMP' },
                { icon: '🧠', title: 'Skill: Business Strategy', description: 'เพื่อต่อยอดจาก PM ลองวิเคราะห์ Competitor Analysis สำหรับโปรเจกต์ถัดไป' }
            );
            break;

        case 'emp-004': // Junior Developer
            recommendations.push(
                { icon: '🎓', title: 'ความสำคัญ: React Skills', description: 'คุณเรียน React ได้ 55% แล้ว ให้เพิ่มความพยายามเพื่อเข้าใจแนวคิดขั้นสูง' },
                { icon: '🎯', title: 'เป้าหมาย: โปรเจกต์ 3 ชิ้น', description: 'คุณต้องสำเร็จโปรเจกต์ 3 ชิ้นเพื่อได้ประสบการณ์ ปัจจุบันทำได้ 40% แล้ว' },
                { icon: '📖', title: 'เรียนรู้: Clean Code Principles', description: 'พื้นฐาน JavaScript ดีแล้ว ลองศึกษา Clean Code เพื่อเขียนโค้ดที่ดีขึ้น' }
            );
            break;

        case 'emp-005': // QA Engineer
            recommendations.push(
                { icon: '🔬', title: 'ความสำคัญ: Test Automation', description: 'คุณเรียน Test Automation ได้ 70% แล้ว ให้ทำให้สมบูรณ์ในเร็วๆ นี้' },
                { icon: '👥', title: 'การพัฒนา: นำทีม QA', description: 'มีประสบการณ์ 3 ปี ลองนำทีมทดสอบเพื่อฝึกทักษด leadership' },
                { icon: '⚙️', title: 'เป้าหมาย: กระบวนการใหม่', description: 'ให้พัฒนากระบวนการทดสอบใหม่ที่ทำให้ประสิทธิภาพดีขึ้น 30%' }
            );
            break;

        case 'emp-006': // Product Manager
            recommendations.push(
                { icon: '🚀', title: 'ความก้าวหน้า: ปล่อย 2 ผลิตภัณฑ์', description: 'ปัจจุบันทำได้ 50% แล้ว ให้จดจำเป้าหมายและเพิ่มความพยายาม' },
                { icon: '📊', title: 'เรียนรู้: Data Analysis', description: 'มีทักษะ User Research แล้ว ลองศึกษา Data Analysis เพื่อตัดสินใจด้วยข้อมูล' },
                { icon: '😊', title: 'เป้าหมาย: ความพึงพอใจ 90%', description: 'ลองติดตามความพึงพอใจของผู้ใช้และยืดขึ้นให้ถึง 90% ปัจจุบันทำได้ 75% แล้ว' }
            );
            break;

        case 'emp-007': // Frontend Developer
            recommendations.push(
                { icon: '⚛️', title: 'ความสำคัญ: React & TypeScript', description: 'คุณเรียน React ได้ 55% แล้ว เพิ่มเติมกับ TypeScript เพื่อโค้ดที่ปลอดภัย' },
                { icon: '✅', title: 'เป้าหมาย: โปรเจกต์ 2 ชิ้น', description: 'สำเร็จโปรเจกต์ 1 ชิ้นแล้ว ทำ 1 ชิ้นต่อไปเพื่อให้ได้ 100%' },
                { icon: '🎨', title: 'ทักษะ: CSS เขิ้น', description: 'ใช้ CSS ได้พื้นฐาน ลองเรียน CSS advanced เพื่อสร้าง UI ที่สวย' }
            );
            break;

        case 'emp-008': // Backend Developer
            recommendations.push(
                { icon: '🏗️', title: 'เป้าหมาย: Microservices', description: 'ปัจจุบันเรียนได้ 40% แล้ว ให้ศึกษาต่อเพื่อเข้าใจสถาปัตยกรรม Microservices' },
                { icon: '👑', title: 'บทบาท: Lead Backend Developer', description: 'ปัจจุบัน 65% แล้ว ลองนำโปรเจกต์ Backend ที่ใหญ่ขึ้น' },
                { icon: '🗄️', title: 'ทักษะ: Database Design', description: 'มีประสบการณ์ SQL แล้ว ลองศึกษา Advanced Database Design สำหรับการ Optimize' }
            );
            break;

        case 'emp-009': // DevOps Engineer
            recommendations.push(
                { icon: '☸️', title: 'เป้าหมาย: Kubernetes Expert', description: 'เรียน Kubernetes ได้ 45% เพิ่มเติมเพื่อเป็นผู้เชี่ยวชาญ' },
                { icon: '☁️', title: 'ความสำคัญ: Cloud Infrastructure', description: 'ทำได้ 60% แล้ว ให้ศึกษาคลาวด์ขั้นสูงเพื่อบริหารอย่างมืออาชีพ' },
                { icon: '🔧', title: 'เป้าหมาย: DevOps Pipeline ใหม่', description: 'พัฒนา Pipeline อัตโนมัติขึ้นมาใหม่เพื่อเร่งความเร็ว' }
            );
            break;

        case 'emp-010': // Data Analyst
            recommendations.push(
                { icon: '🐍', title: 'เรียนรู้: Python for Data Science', description: 'ปัจจุบัน 50% แล้ว เรียน Python เพื่อทำ Data Science ได้มากขึ้น' },
                { icon: '📊', title: 'เป้าหมาย: Big Data Dashboard', description: 'ทำได้ 40% แล้ว ให้เพิ่มความพยายามเพื่อสร้าง Dashboard ที่ดี' },
                { icon: '🔍', title: 'ทักษะ: Advanced SQL', description: 'SQL ของคุณเก่งแล้ว ลองศึกษา Performance Tuning สำหรับคิวรี่ที่ซับซ้อน' }
            );
            break;

        case 'emp-011': // Business Analyst
            recommendations.push(
                { icon: '💡', title: 'เรียนรู้: Business Intelligence', description: 'ปัจจุบัน 45% แล้ว ศึกษาต่อเพื่อเข้าใจบิสเนส BI ได้ลึกขึ้น' },
                { icon: '📋', title: 'เป้าหมาย: เอกสาร BA ที่ดี', description: 'ทำได้ 70% แล้ว ต้องทำให้ละเอียดและชัดเจนมากขึ้น' },
                { icon: '💬', title: 'ทักษะ: การสื่อสาร', description: 'ปรับปรุง Soft Skills โดยฝึก Presentation และ Communication' }
            );
            break;

        case 'emp-012': // UX Researcher
            recommendations.push(
                { icon: '🔬', title: 'เป้าหมาย: Advanced UX Research', description: 'ปัจจุบัน 55% แล้ว เศษเหลือให้เรียนวิธี Research ขั้นสูง' },
                { icon: '✅', title: 'ความสำเร็จ: การสำรวจแรก', description: 'ทำได้ 85% แล้ว ไม่นานก็สำเร็จการสำรวจครั้งแรก' },
                { icon: '📈', title: 'ทักษะ: Data Analysis for UX', description: 'มี User Research ดีแล้ว ลองเพิ่ม Data Analysis เพื่อข้อมูลที่มั่นใจ' }
            );
            break;

        case 'emp-013': // Senior Designer
            recommendations.push(
                { icon: '👨‍💼', title: 'บทบาท: Design Team Lead', description: 'ทำได้ 75% แล้ว ลองนำทีมออกแบบอย่างเต็มที่' },
                { icon: '🎨', title: 'เป้าหมาย: Design System ใจกว้าง', description: 'ทำได้ 80% แล้ว ให้ทำให้สมบูรณ์เพื่อให้ทีมใช้ได้สะดวก' },
                { icon: '📚', title: 'การพัฒนา: สอน Design', description: 'ลองสอน Design ให้ junior designer เพื่อแบ่งปันความรู้' }
            );
            break;

        case 'emp-014': // Content Manager
            recommendations.push(
                { icon: '📝', title: 'เรียนรู้: Content Strategy', description: 'ปัจจุบัน 50% แล้ว ศึกษา Content Strategy เพื่อวางแผนเนื้อหา' },
                { icon: '✍️', title: 'เป้าหมาย: เขียน 50 บทความ', description: 'ปัจจุบัน 35% แล้ว ต้องเขียนอย่างนี้ต่อไปจนถึง 100%' },
                { icon: '🔍', title: 'ทักษะ: SEO Optimization', description: 'SEO ของคุณใช้ได้ 65% เพิ่มเติมเพื่อให้บทความติดบนแรกของ Google' }
            );
            break;

        case 'emp-015': // Marketing Manager
            recommendations.push(
                { icon: '🎯', title: 'เป้าหมาย: แคมเปญ 3 ครั้ง', description: 'ปัจจุบัน 50% เพิ่มเติมเพื่อให้ 2 แคมเปญเสร็จสิ้น' },
                { icon: '📱', title: 'เรียนรู้: Digital Marketing', description: 'ปัจจุบัน 60% ศึกษา Paid Ads และ Social Media Strategy' },
                { icon: '👥', title: 'บทบาท: Market Leader', description: 'ทำได้ 70% แล้ว ลองนำทีมการตลาดให้ประสบความสำเร็จ' }
            );
            break;

        case 'emp-016': // Systems Administrator
            recommendations.push(
                { icon: '🔒', title: 'เรียนรู้: Cloud Security', description: 'ปัจจุบัน 45% เรียน AWS/Azure Security เพื่อปกป้องระบบ' },
                { icon: '🖥️', title: 'บริหาร: IT Infrastructure', description: 'ทำได้ 70% แล้ว ให้จัดการระบบอย่างมืออาชีพและมีประสิทธิภาพ' },
                { icon: '🛡️', title: 'เป้าหมาย: ปลอดภัย 100%', description: 'ปรับปรุงระบบความปลอดภัยให้มีความมั่นคงต่อภัยคุกคาม' }
            );
            break;

        case 'emp-017': // Technical Writer
            recommendations.push(
                { icon: '📖', title: 'เป้าหมาย: API Documentation', description: 'ปัจจุบัน 55% เขียนเอกสาร API ให้สมบูรณ์และใช้ง่าย' },
                { icon: '🛠️', title: 'ทักษะ: เทคนิคเขียน', description: 'ปัจจุบัน 45% ลองศึกษาเทคนิคการเขียนเอกสารที่ดี' },
                { icon: '✍️', title: 'การปรับปรุง: ทักษะการเขียน', description: 'ทำได้ 65% แล้ว ให้ฝึกเขียนให้เข้าใจง่าย สั้น และชัดเจน' }
            );
            break;

        case 'emp-018': // HR Manager
            recommendations.push(
                { icon: '👥', title: 'เป้าหมาย: โปรแกรมพนักงาน', description: 'ปัจจุบัน 60% พัฒนาโปรแกรมฝึกอบรมให้ดีขึ้น' },
                { icon: '❤️', title: 'ความสำเร็จ: Retention', description: 'ทำได้ 75% แล้ว เพิ่มเติมเพื่อให้คนที่ดีอยู่กับองค์กร' },
                { icon: '📚', title: 'เรียนรู้: HR Strategy', description: 'ปัจจุบัน 50% ศึกษา Strategic HR เพื่อพัฒนาองค์กร' }
            );
            break;

        case 'emp-019': // Finance Analyst
            recommendations.push(
                { icon: '📊', title: 'เรียนรู้: Financial Forecasting', description: 'ปัจจุบัน 45% เรียน Forecasting เพื่อคาดการณ์ขาย' },
                { icon: '💰', title: 'เป้าหมาย: งบประมาณ', description: 'ทำได้ 70% แล้ว ให้วิเคราะห์งบประมาณอย่างลึกขึ้น' },
                { icon: '📈', title: 'ทักษะ: Excel Advanced', description: 'ทำได้ 80% แล้ว ลองใช้ Advanced Excel Functions สำหรับ Analysis' }
            );
            break;

        case 'emp-020': // Operations Manager
            recommendations.push(
                { icon: '⚙️', title: 'บริหาร: Operations', description: 'ทำได้ 70% แล้ว ให้ปรับปรุงกระบวนการและประสิทธิภาพ' },
                { icon: '🏭', title: 'เรียนรู้: Lean Management', description: 'ปัจจุบัน 55% ศึกษา Lean เพื่อลด Waste และเพิ่มประสิทธิภาพ' },
                { icon: '📦', title: 'เป้าหมาย: Supply Chain', description: 'ปัจจุบัน 60% ลองปรับปรุง Supply Chain ให้เร็วและราคาถูก' }
            );
            break;

        default:
            // Fallback recommendations based on skill gaps
            const gaps = emp.goalSkills?.filter(goal => {
                const current = emp.currentSkills?.find(s => s.name === goal.name)?.level || 0;
                return current < goal.targetLevel;
            }) || [];

            return gaps.slice(0, 3).map(gap => ({
                icon: '📚',
                title: `พัฒนา ${gap.name}`,
                description: `ยังมีช่องว่างในทักษะนี้ ลองเข้าร่วมคอร์สเพื่อพัฒนาตัวเอง`
            }));
    }

    return recommendations;
}

/* ===== Circular Progress Drawing ===== */
function drawCircularProgress(circleId, textId, percentage) {
    const circle = document.getElementById(circleId);
    if (!circle) return;

    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    circle.style.strokeDashoffset = strokeDashoffset;

    const textEl = document.getElementById(textId);
    if (textEl) textEl.textContent = Math.round(percentage) + '%';
}

/* ===== Sample Data Generation ===== */
function generateSampleData() {
    appState.employees = [
        {
            id: 'emp-001',
            name: 'สมชาย วรรณศรี',
            role: 'Senior Full Stack Developer',
            department: 'Engineering',
            joinDate: '2019-03-01',
            experience: 6,
            phone: '081-234-5678',
            email: 'somchai.w@techsolutions.sk',
            status: 'active',
            currentSkills: [
                { name: 'JavaScript/TypeScript', level: 5 },
                { name: 'React', level: 5 },
                { name: 'Node.js', level: 4 },
                { name: 'Docker & K8s', level: 3 },
                { name: 'PostgreSQL', level: 4 }
            ],
            goalSkills: [
                { name: 'Cloud Architecture (AWS)', targetLevel: 4 },
                { name: 'System Design', targetLevel: 5 },
                { name: 'Team Leadership', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2023-01-01', position: 'Senior Full Stack Developer', department: 'Engineering', event: 'เลื่อนตำแหน่ง', achievement: 'นำทีมพัฒนาระบบ ERP Core ใหม่ ลดเวลาประมวลผลได้ 40%' },
                { date: '2021-06-15', position: 'Full Stack Developer', department: 'Engineering', event: 'เลื่อนตำแหน่ง', achievement: 'พัฒนาระบบ Payment Gateway Interface รองรับการจ่ายเงิน 5 ช่องทาง' },
                { date: '2020-01-10', position: 'Junior Developer', department: 'Engineering', event: 'เริ่มงาน', achievement: 'เข้าร่วมทีม Frontend พัฒนาหน้า Dashboard สำหรับลูกค้า' },
                { date: '2019-03-01', position: 'Intern Developer', department: 'Engineering', event: 'นักศึกษาฝึกงาน', achievement: 'ฝึกงานในโปรเจกต์ระบบจัดการเอกสารภายใน' }
            ],
            progressHistory: [
                { date: '2024-01-15', skillsProgress: 95, title: 'Tech Lead Project A', desc: 'ได้รับมอบหมายให้ดูแล Architecture ของโปรเจกต์ใหม่' },
                { date: '2023-06-20', skillsProgress: 88, title: 'Mentor Award', desc: 'ได้รับรางวัลพนักงานดีเด่นด้านการสอนงานรุ่นน้อง' },
                { date: '2022-12-10', skillsProgress: 75, title: 'AWS Associate Cert', desc: 'สอบผ่านใบรับรอง AWS Developer Associate' }
            ]
        },
        {
            id: 'emp-002',
            name: 'สมหญิง นวลจันทร์',
            role: 'Lead UI/UX Designer',
            department: 'Design',
            joinDate: '2020-08-15',
            experience: 5,
            phone: '082-345-6789',
            email: 'somying.n@techsolutions.sk',
            status: 'active',
            currentSkills: [
                { name: 'Figma', level: 5 },
                { name: 'User Research', level: 5 },
                { name: 'Adobe Creative Cloud', level: 4 },
                { name: 'Prototyping', level: 5 },
                { name: 'HTML/CSS Basics', level: 3 }
            ],
            goalSkills: [
                { name: 'Design Systems Management', targetLevel: 5 },
                { name: 'Frontend Frameworks (React)', targetLevel: 3 },
                { name: 'Data-Driven Design', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2024-01-01', position: 'Lead UI/UX Designer', department: 'Design', event: 'เลื่อนตำแหน่ง', achievement: 'รับผิดชอบ Design System กลางขององค์กรทั้งหมด' },
                { date: '2022-03-01', position: 'Senior UI/UX Designer', department: 'Design', event: 'เลื่อนตำแหน่ง', achievement: 'ออกแบบ Mobile App ใหม่ มียอดดาวน์โหลด 100k+' },
                { date: '2020-08-15', position: 'UI Designer', department: 'Design', event: 'เริ่มงาน', achievement: 'ออกแบบ Landing Page สำหรับแคมเปญการตลาด' }
            ],
            progressHistory: [
                { date: '2023-11-20', skillsProgress: 92, title: 'Design System V2', desc: 'ปล่อยเวอร์ชั่น 2.0 ของ Design System เพิ่ม Efficiency 30%' },
                { date: '2022-08-15', skillsProgress: 80, title: 'Best Design Award', desc: 'ได้รับรางวัลการออกแบบยอดเยี่ยมประจำปี' }
            ]
        },
        {
            id: 'emp-003',
            name: 'วิชัย มั่นคง',
            role: 'Senior Project Manager',
            department: 'Management',
            joinDate: '2018-05-20',
            experience: 7,
            phone: '083-456-7890',
            email: 'wichai.m@techsolutions.sk',
            status: 'active',
            currentSkills: [
                { name: 'Project Management (PMP)', level: 5 },
                { name: 'Agile/Scrum', level: 5 },
                { name: 'Risk Management', level: 4 },
                { name: 'Stakeholder Mgmt', level: 5 },
                { name: 'JIRA/Confluence', level: 5 }
            ],
            goalSkills: [
                { name: 'Business Strategy', targetLevel: 4 },
                { name: 'Financial Analysis', targetLevel: 3 },
                { name: 'Program Management', targetLevel: 5 }
            ],
            careerHistory: [
                { date: '2022-06-01', position: 'Senior Project Manager', department: 'Management', event: 'เลื่อนตำแหน่ง', achievement: 'ดูแล Portfolio มูลค่า 50 ล้านบาท' },
                { date: '2020-01-01', position: 'Project Manager', department: 'Management', event: 'เลื่อนตำแหน่ง', achievement: 'บริหารโครงการ Go-to-Market สำเร็จทันเวลา' },
                { date: '2018-05-20', position: 'Assistant PM', department: 'Management', event: 'เริ่มงาน', achievement: 'ประสานงานทีมพัฒนาและทีม Business' }
            ],
            progressHistory: [
                { date: '2023-12-10', skillsProgress: 95, title: 'PMP Certification', desc: 'ได้รับใบรับรอง PMP อย่างเป็นทางการ' },
                { date: '2022-10-05', skillsProgress: 85, title: 'Agile Transition', desc: 'นำทีม 5 ทีมเปลี่ยนผ่านสู่ Agile Methodology ได้สำเร็จ' }
            ]
        },
        {
            id: 'emp-004',
            name: 'นัฐ สวัสดิ์',
            role: 'Junior Developer',
            department: 'Engineering',
            joinDate: '2023-01-01',
            experience: 1,
            phone: '084-567-8901',
            currentSkills: [
                { name: 'JavaScript', level: 2 },
                { name: 'HTML/CSS', level: 3 }
            ],
            goalSkills: [
                { name: 'JavaScript', targetLevel: 4 },
                { name: 'React', targetLevel: 3 },
                { name: 'Python', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2023-01-01', position: 'Junior Developer', department: 'Engineering', event: 'เริ่มงานครั้งแรก' }
            ],
            progressHistory: [
                { date: '2023-01-01', skillsProgress: 20, description: 'เริ่มเป็นนักพัฒนา' },
                { date: '2023-06-15', skillsProgress: 40, description: 'สำเร็จโปรเจกต์แรก' },
                { date: '2024-06-15', skillsProgress: 55, description: '1 ปีประสบการณ์' },
                { date: '2024-12-15', skillsProgress: 65, description: 'เรียนรู้ React' }
            ]
        },
        {
            id: 'emp-005',
            name: 'นิยา อาจารย์',
            role: 'QA Engineer',
            department: 'Quality',
            joinDate: '2021-06-15',
            experience: 3,
            phone: '085-678-9012',
            currentSkills: [
                { name: 'Testing', level: 4 },
                { name: 'Automation', level: 3 }
            ],
            goalSkills: [
                { name: 'Testing', targetLevel: 5 },
                { name: 'Automation', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2021-06-15', position: 'QA Tester', department: 'Quality', event: 'เริ่มงาน' },
                { date: '2022-12-01', position: 'QA Engineer', department: 'Quality', event: 'เลื่อนเป็น Engineer' }
            ],
            progressHistory: [
                { date: '2021-06-15', skillsProgress: 25, description: 'เริ่มทดสอบ' },
                { date: '2022-06-15', skillsProgress: 50, description: 'ทดสอบด้วยอัตโนมัติ' },
                { date: '2023-06-15', skillsProgress: 72, description: 'นำทีม QA' },
                { date: '2024-12-15', skillsProgress: 82, description: '3 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-006',
            name: 'ปรีดา มงคล',
            role: 'Product Manager',
            department: 'Product',
            joinDate: '2020-05-20',
            experience: 5,
            phone: '086-789-0123',
            currentSkills: [
                { name: 'Product Strategy', level: 4 },
                { name: 'User Research', level: 4 }
            ],
            goalSkills: [
                { name: 'Product Strategy', targetLevel: 5 },
                { name: 'Data Analysis', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2020-05-20', position: 'Associate Product Manager', department: 'Product', event: 'เริ่มงาน' },
                { date: '2021-11-01', position: 'Product Manager', department: 'Product', event: 'เลื่อนเป็น PM' }
            ],
            progressHistory: [
                { date: '2020-05-20', skillsProgress: 15, description: 'เริ่มบริหารผลิตภัณฑ์' },
                { date: '2021-05-20', skillsProgress: 45, description: 'ปล่อยผลิตภัณฑ์ใหม่' },
                { date: '2022-05-20', skillsProgress: 70, description: 'บริหารพอร์ตโฟลิโอ' },
                { date: '2023-05-20', skillsProgress: 82, description: 'ได้รับรางวัล' },
                { date: '2024-12-15', skillsProgress: 90, description: '5 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-007',
            name: 'มนต์ทศ สิทธิ์',
            role: 'Frontend Developer',
            department: 'Engineering',
            joinDate: '2022-03-10',
            experience: 2,
            phone: '087-890-1234',
            currentSkills: [
                { name: 'React', level: 3 },
                { name: 'Vue.js', level: 2 }
            ],
            goalSkills: [
                { name: 'React', targetLevel: 5 },
                { name: 'TypeScript', targetLevel: 4 },
                { name: 'CSS', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2022-03-10', position: 'Junior Frontend Developer', department: 'Engineering', event: 'เริ่มงาน' },
                { date: '2023-09-01', position: 'Frontend Developer', department: 'Engineering', event: 'เลื่อนระดับ' }
            ],
            progressHistory: [
                { date: '2022-03-10', skillsProgress: 18, description: 'เริ่มพัฒนา Frontend' },
                { date: '2022-09-10', skillsProgress: 40, description: 'สำเร็จโปรเจกต์' },
                { date: '2023-09-10', skillsProgress: 62, description: '1.5 ปีประสบการณ์' },
                { date: '2024-12-15', skillsProgress: 75, description: 'ศึกษา TypeScript' }
            ]
        },
        {
            id: 'emp-008',
            name: 'สมพร ศรีสวัสดิ์',
            role: 'Backend Developer',
            department: 'Engineering',
            joinDate: '2021-09-01',
            experience: 3,
            phone: '088-901-2345',
            currentSkills: [
                { name: 'Python', level: 4 },
                { name: 'Django', level: 3 },
                { name: 'SQL', level: 3 }
            ],
            goalSkills: [
                { name: 'Python', targetLevel: 5 },
                { name: 'Django', targetLevel: 5 },
                { name: 'Microservices', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2021-09-01', position: 'Junior Backend Developer', department: 'Engineering', event: 'เริ่มงาน' },
                { date: '2023-03-01', position: 'Backend Developer', department: 'Engineering', event: 'เลื่อนระดับ' }
            ],
            progressHistory: [
                { date: '2021-09-01', skillsProgress: 22, description: 'เริ่มพัฒนา Backend' },
                { date: '2022-03-01', skillsProgress: 45, description: 'ทำ REST API' },
                { date: '2023-03-01', skillsProgress: 68, description: 'นำโปรเจกต์' },
                { date: '2024-12-15', skillsProgress: 80, description: '3 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-009',
            name: 'วชิรา ตรัยศรี',
            role: 'DevOps Engineer',
            department: 'Infrastructure',
            joinDate: '2020-08-12',
            experience: 4,
            phone: '089-012-3456',
            currentSkills: [
                { name: 'Docker', level: 4 },
                { name: 'Kubernetes', level: 2 }
            ],
            goalSkills: [
                { name: 'Docker', targetLevel: 5 },
                { name: 'Kubernetes', targetLevel: 4 },
                { name: 'Cloud Architecture', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2020-08-12', position: 'DevOps Engineer', department: 'Infrastructure', event: 'เริ่มงาน' },
                { date: '2022-02-01', position: 'Senior DevOps Engineer', department: 'Infrastructure', event: 'เลื่อนเป็น Senior' }
            ],
            progressHistory: [
                { date: '2020-08-12', skillsProgress: 20, description: 'เริ่มจัดการโครงสร้าง' },
                { date: '2021-08-12', skillsProgress: 48, description: 'นำ Docker มาใช้' },
                { date: '2022-08-12', skillsProgress: 72, description: 'จัดการ Infrastructure' },
                { date: '2024-12-15', skillsProgress: 85, description: '4 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-010',
            name: 'ชมพูนัท สิทธิ์',
            role: 'Data Analyst',
            department: 'Analytics',
            joinDate: '2022-01-15',
            experience: 2,
            phone: '080-123-4567',
            currentSkills: [
                { name: 'SQL', level: 4 },
                { name: 'Tableau', level: 3 }
            ],
            goalSkills: [
                { name: 'SQL', targetLevel: 5 },
                { name: 'Python', targetLevel: 3 },
                { name: 'Power BI', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2022-01-15', position: 'Junior Data Analyst', department: 'Analytics', event: 'เริ่มงาน' },
                { date: '2023-07-01', position: 'Data Analyst', department: 'Analytics', event: 'เลื่อนระดับ' }
            ],
            progressHistory: [
                { date: '2022-01-15', skillsProgress: 20, description: 'เริ่มวิเคราะห์ข้อมูล' },
                { date: '2022-07-15', skillsProgress: 42, description: 'สร้างแดชบอร์ด' },
                { date: '2023-07-15', skillsProgress: 65, description: '1 ปีประสบการณ์' },
                { date: '2024-12-15', skillsProgress: 78, description: 'เรียนรู้ Power BI' }
            ]
        },
        {
            id: 'emp-011',
            name: 'จารุ เจริญรัชต์',
            role: 'Business Analyst',
            department: 'Business',
            joinDate: '2020-11-08',
            experience: 4,
            phone: '081-345-6789',
            currentSkills: [
                { name: 'Requirements', level: 4 },
                { name: 'Documentation', level: 3 }
            ],
            goalSkills: [
                { name: 'Requirements', targetLevel: 5 },
                { name: 'Data Analysis', targetLevel: 3 },
                { name: 'Communication', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2020-11-08', position: 'Business Analyst', department: 'Business', event: 'เริ่มงาน' },
                { date: '2022-05-01', position: 'Senior Business Analyst', department: 'Business', event: 'เลื่อนเป็น Senior' }
            ],
            progressHistory: [
                { date: '2020-11-08', skillsProgress: 25, description: 'วิเคราะห์ธุรกิจ' },
                { date: '2021-11-08', skillsProgress: 50, description: 'เขียนเอกสาร' },
                { date: '2022-11-08', skillsProgress: 72, description: 'นำทีมวิเคราะห์' },
                { date: '2024-12-15', skillsProgress: 85, description: '4 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-012',
            name: 'ศรีนวล ธรรมกุล',
            role: 'UX Researcher',
            department: 'Design',
            joinDate: '2021-07-22',
            experience: 3,
            phone: '082-456-7890',
            currentSkills: [
                { name: 'User Research', level: 4 },
                { name: 'Prototyping', level: 3 }
            ],
            goalSkills: [
                { name: 'User Research', targetLevel: 5 },
                { name: 'Data Analysis', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2021-07-22', position: 'UX Researcher', department: 'Design', event: 'เริ่มงาน' }
            ],
            progressHistory: [
                { date: '2021-07-22', skillsProgress: 20, description: 'เริ่มวิจัย UX' },
                { date: '2022-07-22', skillsProgress: 48, description: 'สำเร็จการศึกษา' },
                { date: '2023-07-22', skillsProgress: 70, description: 'ปรึกษา UX' },
                { date: '2024-12-15', skillsProgress: 82, description: '3 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-013',
            name: 'เอกพล พัฒนี',
            role: 'Senior Designer',
            department: 'Design',
            joinDate: '2019-05-10',
            experience: 6,
            phone: '083-567-8901',
            currentSkills: [
                { name: 'Design Systems', level: 5 },
                { name: 'Figma', level: 4 },
                { name: 'Branding', level: 4 }
            ],
            goalSkills: [
                { name: 'Design Systems', targetLevel: 5 },
                { name: 'Leadership', targetLevel: 4 },
                { name: 'Accessibility', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2019-05-10', position: 'Junior Designer', department: 'Design', event: 'เริ่มงาน' },
                { date: '2020-11-01', position: 'Designer', department: 'Design', event: 'เลื่อนระดับ' },
                { date: '2022-05-01', position: 'Senior Designer', department: 'Design', event: 'เลื่อนเป็น Senior' }
            ],
            progressHistory: [
                { date: '2019-05-10', skillsProgress: 18, description: 'เริ่นออกแบบ' },
                { date: '2020-05-10', skillsProgress: 42, description: 'นำโปรเจกต์ดีไซน์' },
                { date: '2021-05-10', skillsProgress: 68, description: 'สร้าง Design System' },
                { date: '2022-05-10', skillsProgress: 85, description: 'นำทีมออกแบบ' },
                { date: '2024-12-15', skillsProgress: 94, description: '6 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-014',
            name: 'สมนึก ศุขสินธุ์',
            role: 'Content Manager',
            department: 'Marketing',
            joinDate: '2021-10-05',
            experience: 3,
            phone: '084-678-9012',
            currentSkills: [
                { name: 'Content Writing', level: 4 },
                { name: 'SEO', level: 3 }
            ],
            goalSkills: [
                { name: 'Content Strategy', targetLevel: 4 },
                { name: 'Analytics', targetLevel: 3 },
                { name: 'Leadership', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2021-10-05', position: 'Content Writer', department: 'Marketing', event: 'เริ่มงาน' },
                { date: '2023-04-01', position: 'Content Manager', department: 'Marketing', event: 'เลื่อนเป็นผู้จัดการ' }
            ],
            progressHistory: [
                { date: '2021-10-05', skillsProgress: 22, description: 'เริ่มเขียนเนื้อหา' },
                { date: '2022-10-05', skillsProgress: 48, description: 'เรียนรู้ SEO' },
                { date: '2023-10-05', skillsProgress: 70, description: 'จัดการเนื้อหา' },
                { date: '2024-12-15', skillsProgress: 80, description: '3 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-015',
            name: 'วารีย์ สมบูรณ์',
            role: 'Marketing Manager',
            department: 'Marketing',
            joinDate: '2020-04-01',
            experience: 5,
            phone: '085-789-0123',
            currentSkills: [
                { name: 'Marketing Strategy', level: 4 },
                { name: 'Analytics', level: 3 }
            ],
            goalSkills: [
                { name: 'Marketing Strategy', targetLevel: 5 },
                { name: 'Digital Marketing', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2020-04-01', position: 'Marketing Executive', department: 'Marketing', event: 'เริ่มงาน' },
                { date: '2021-10-01', position: 'Marketing Manager', department: 'Marketing', event: 'เลื่อนเป็นผู้จัดการ' }
            ],
            progressHistory: [
                { date: '2020-04-01', skillsProgress: 20, description: 'เริ่มด้านการตลาด' },
                { date: '2021-04-01', skillsProgress: 48, description: 'ปล่อยแคมเปญ' },
                { date: '2022-04-01', skillsProgress: 70, description: 'นำทีมการตลาด' },
                { date: '2023-04-01', skillsProgress: 82, description: 'สร้างแบรนด์' },
                { date: '2024-12-15', skillsProgress: 90, description: '5 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-016',
            name: 'บัญชา ชาตรี',
            role: 'Systems Administrator',
            department: 'IT',
            joinDate: '2019-12-01',
            experience: 5,
            phone: '086-890-1234',
            currentSkills: [
                { name: 'Network Admin', level: 4 },
                { name: 'Security', level: 3 }
            ],
            goalSkills: [
                { name: 'Network Admin', targetLevel: 5 },
                { name: 'Cloud Security', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2019-12-01', position: 'IT Support', department: 'IT', event: 'เริ่มงาน' },
                { date: '2021-06-01', position: 'Systems Administrator', department: 'IT', event: 'เลื่อนเป็นผู้ดูแลระบบ' }
            ],
            progressHistory: [
                { date: '2019-12-01', skillsProgress: 20, description: 'ดูแล IT Support' },
                { date: '2020-12-01', skillsProgress: 45, description: 'ดูแลเครือข่าย' },
                { date: '2021-12-01', skillsProgress: 68, description: 'บริหารระบบ' },
                { date: '2023-12-01', skillsProgress: 82, description: 'ดูแล Cloud' },
                { date: '2024-12-15', skillsProgress: 90, description: '5 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-017',
            name: 'กิตติ ลิขิต',
            role: 'Technical Writer',
            department: 'Documentation',
            joinDate: '2022-02-14',
            experience: 2,
            phone: '087-901-2345',
            currentSkills: [
                { name: 'Technical Writing', level: 3 },
                { name: 'API Documentation', level: 2 }
            ],
            goalSkills: [
                { name: 'Technical Writing', targetLevel: 4 },
                { name: 'API Documentation', targetLevel: 4 },
                { name: 'User Documentation', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2022-02-14', position: 'Technical Writer', department: 'Documentation', event: 'เริ่มงาน' }
            ],
            progressHistory: [
                { date: '2022-02-14', skillsProgress: 18, description: 'เริ่มเขียนเอกสาร' },
                { date: '2022-08-14', skillsProgress: 40, description: 'เขียน API Documentation' },
                { date: '2023-08-14', skillsProgress: 65, description: '1 ปีประสบการณ์' },
                { date: '2024-12-15', skillsProgress: 78, description: 'ผู้เชี่ยวชาญเอกสาร' }
            ]
        },
        {
            id: 'emp-018',
            name: 'ชนิดา รัตนกุล',
            role: 'HR Manager',
            department: 'Human Resources',
            joinDate: '2020-06-20',
            experience: 5,
            phone: '088-012-3456',
            currentSkills: [
                { name: 'HR Management', level: 4 },
                { name: 'Recruitment', level: 4 }
            ],
            goalSkills: [
                { name: 'HR Strategy', targetLevel: 4 },
                { name: 'Employee Development', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 5 }
            ],
            careerHistory: [
                { date: '2020-06-20', position: 'HR Executive', department: 'Human Resources', event: 'เริ่มงาน' },
                { date: '2021-12-01', position: 'HR Manager', department: 'Human Resources', event: 'เลื่อนเป็นผู้จัดการ' }
            ],
            progressHistory: [
                { date: '2020-06-20', skillsProgress: 20, description: 'เริ่ม HR Management' },
                { date: '2021-06-20', skillsProgress: 48, description: 'บริหารการรับสมัคร' },
                { date: '2022-06-20', skillsProgress: 70, description: 'พัฒนาบุคลากร' },
                { date: '2023-06-20', skillsProgress: 82, description: 'นำทีม HR' },
                { date: '2024-12-15', skillsProgress: 90, description: '5 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-019',
            name: 'สมศาล ณ สกลนคร',
            role: 'Finance Analyst',
            department: 'Finance',
            joinDate: '2021-03-01',
            experience: 3,
            phone: '089-123-4567',
            currentSkills: [
                { name: 'Financial Analysis', level: 3 },
                { name: 'Excel', level: 4 }
            ],
            goalSkills: [
                { name: 'Financial Planning', targetLevel: 4 },
                { name: 'Forecasting', targetLevel: 3 },
                { name: 'Leadership', targetLevel: 3 }
            ],
            careerHistory: [
                { date: '2021-03-01', position: 'Junior Finance Analyst', department: 'Finance', event: 'เริ่มงาน' },
                { date: '2022-09-01', position: 'Finance Analyst', department: 'Finance', event: 'เลื่อนระดับ' }
            ],
            progressHistory: [
                { date: '2021-03-01', skillsProgress: 22, description: 'วิเคราะห์การเงิน' },
                { date: '2022-03-01', skillsProgress: 48, description: 'บัญชี Excel' },
                { date: '2023-03-01', skillsProgress: 70, description: 'วางแผนการเงิน' },
                { date: '2024-12-15', skillsProgress: 82, description: '3 ปีประสบการณ์' }
            ]
        },
        {
            id: 'emp-020',
            name: 'อนุชา มิตรวิจิตร',
            role: 'Operations Manager',
            department: 'Operations',
            joinDate: '2020-02-10',
            experience: 5,
            phone: '080-234-5678',
            currentSkills: [
                { name: 'Operations', level: 4 },
                { name: 'Process Improvement', level: 3 }
            ],
            goalSkills: [
                { name: 'Operations Strategy', targetLevel: 4 },
                { name: 'Lean Management', targetLevel: 4 },
                { name: 'Leadership', targetLevel: 4 }
            ],
            careerHistory: [
                { date: '2020-02-10', position: 'Operations Coordinator', department: 'Operations', event: 'เริ่มงาน' },
                { date: '2021-08-01', position: 'Operations Manager', department: 'Operations', event: 'เลื่อนเป็นผู้จัดการ' }
            ],
            progressHistory: [
                { date: '2020-02-10', skillsProgress: 18, description: 'เริ่มจัดการการปฏิบัติการ' },
                { date: '2021-02-10', skillsProgress: 45, description: 'ปรับปรุงกระบวนการ' },
                { date: '2022-02-10', skillsProgress: 70, description: 'นำปฏิบัติการ' },
                { date: '2023-02-10', skillsProgress: 82, description: 'Lean Management' },
                { date: '2024-12-15', skillsProgress: 90, description: '5 ปีประสบการณ์' }
            ]
        }
    ];

    appState.goals = [
        // emp-001: สมชาย วรรณศรี
        { id: 'goal-001', employeeId: 'emp-001', goal: 'เรียนรู้ TypeScript เป็นระดับสูง', priority: 'high', dueDate: '2025-06-30', progress: 60, status: 'in-progress' },
        { id: 'goal-002', employeeId: 'emp-001', goal: 'นำทีมโปรเจกต์ backend', priority: 'high', dueDate: '2025-09-30', progress: 45, status: 'in-progress' },
        { id: 'goal-003', employeeId: 'emp-001', goal: 'ฝึกอบรมจูเนียรดีเวลอปเปอร์', priority: 'medium', dueDate: '2025-08-31', progress: 30, status: 'in-progress' },

        // emp-002: สมหญิง นวลจันทร์
        { id: 'goal-004', employeeId: 'emp-002', goal: 'สร้าง Design System ที่สมบูรณ์', priority: 'high', dueDate: '2025-07-31', progress: 75, status: 'in-progress' },
        { id: 'goal-005', employeeId: 'emp-002', goal: 'เรียนรู้ Frontend Development', priority: 'medium', dueDate: '2025-12-31', progress: 40, status: 'in-progress' },
        { id: 'goal-006', employeeId: 'emp-002', goal: 'สอบใบประกาศนียบัตร UX', priority: 'medium', dueDate: '2025-10-31', progress: 50, status: 'in-progress' },

        // emp-003: วิชัย มั่นคง
        { id: 'goal-007', employeeId: 'emp-003', goal: 'บรรลุเป้าหมายทีมในไตรมาส', priority: 'high', dueDate: '2025-12-31', progress: 80, status: 'in-progress' },
        { id: 'goal-008', employeeId: 'emp-003', goal: 'เรียนรู้ Agile Coaching', priority: 'medium', dueDate: '2025-09-30', progress: 65, status: 'in-progress' },
        { id: 'goal-009', employeeId: 'emp-003', goal: 'พัฒนาวัฒนธรรมทีม', priority: 'high', dueDate: '2025-11-30', progress: 70, status: 'in-progress' },

        // emp-004: นัฐ สวัสดิ์
        { id: 'goal-010', employeeId: 'emp-004', goal: 'เรียนรู้ React ขั้นสูง', priority: 'high', dueDate: '2025-09-30', progress: 55, status: 'in-progress' },
        { id: 'goal-011', employeeId: 'emp-004', goal: 'สำเร็จโปรเจกต์ 3 ชิ้น', priority: 'high', dueDate: '2025-12-31', progress: 40, status: 'in-progress' },
        { id: 'goal-012', employeeId: 'emp-004', goal: 'เขียนโค้ดที่สะอาด (Clean Code)', priority: 'medium', dueDate: '2025-08-31', progress: 65, status: 'in-progress' },

        // emp-005: นิยา อาจารย์
        { id: 'goal-013', employeeId: 'emp-005', goal: 'เรียนรู้ Test Automation ขั้นสูง', priority: 'high', dueDate: '2025-08-31', progress: 70, status: 'in-progress' },
        { id: 'goal-014', employeeId: 'emp-005', goal: 'นำทีม QA', priority: 'medium', dueDate: '2025-10-31', progress: 50, status: 'in-progress' },
        { id: 'goal-015', employeeId: 'emp-005', goal: 'พัฒนากระบวนการทดสอบ', priority: 'high', dueDate: '2025-09-30', progress: 60, status: 'in-progress' },

        // emp-006: ปรีดา มงคล
        { id: 'goal-016', employeeId: 'emp-006', goal: 'ปล่อยผลิตภัณฑ์ใหม่ 2 ตัว', priority: 'high', dueDate: '2025-12-31', progress: 50, status: 'in-progress' },
        { id: 'goal-017', employeeId: 'emp-006', goal: 'เรียนรู้ Data Analysis ขั้นสูง', priority: 'medium', dueDate: '2025-10-31', progress: 45, status: 'in-progress' },
        { id: 'goal-018', employeeId: 'emp-006', goal: 'บรรลุเป้าหมาย User Satisfaction', priority: 'high', dueDate: '2025-11-30', progress: 75, status: 'in-progress' },

        // emp-007: มนต์ทศ สิทธิ์
        { id: 'goal-019', employeeId: 'emp-007', goal: 'เรียนรู้ TypeScript และ React', priority: 'high', dueDate: '2025-10-31', progress: 55, status: 'in-progress' },
        { id: 'goal-020', employeeId: 'emp-007', goal: 'สำเร็จโปรเจกต์พื้นฐาน', priority: 'high', dueDate: '2025-08-31', progress: 80, status: 'in-progress' },
        { id: 'goal-021', employeeId: 'emp-007', goal: 'ปรับปรุงทักษะ CSS', priority: 'medium', dueDate: '2025-09-30', progress: 60, status: 'in-progress' },

        // emp-008: สมพร ศรีสวัสดิ์
        { id: 'goal-022', employeeId: 'emp-008', goal: 'เรียนรู้ Microservices', priority: 'high', dueDate: '2025-11-30', progress: 40, status: 'in-progress' },
        { id: 'goal-023', employeeId: 'emp-008', goal: 'นำโปรเจกต์ Backend', priority: 'high', dueDate: '2025-09-30', progress: 65, status: 'in-progress' },
        { id: 'goal-024', employeeId: 'emp-008', goal: 'ปรับปรุงทักษะ Database Design', priority: 'medium', dueDate: '2025-10-31', progress: 55, status: 'in-progress' },

        // emp-009: วชิรา ตรัยศรี
        { id: 'goal-025', employeeId: 'emp-009', goal: 'เรียนรู้ Kubernetes ขั้นสูง', priority: 'high', dueDate: '2025-10-31', progress: 45, status: 'in-progress' },
        { id: 'goal-026', employeeId: 'emp-009', goal: 'บริหาร Cloud Infrastructure', priority: 'high', dueDate: '2025-12-31', progress: 60, status: 'in-progress' },
        { id: 'goal-027', employeeId: 'emp-009', goal: 'พัฒนา DevOps Pipeline', priority: 'medium', dueDate: '2025-09-30', progress: 70, status: 'in-progress' },

        // emp-010: ชมพูนัท สิทธิ์
        { id: 'goal-028', employeeId: 'emp-010', goal: 'เรียนรู้ Python สำหรับข้อมูล', priority: 'high', dueDate: '2025-09-30', progress: 50, status: 'in-progress' },
        { id: 'goal-029', employeeId: 'emp-010', goal: 'สร้าง Dashboard ในบิ๊กดาต้า', priority: 'high', dueDate: '2025-11-30', progress: 40, status: 'in-progress' },
        { id: 'goal-030', employeeId: 'emp-010', goal: 'ปรับปรุงทักษะ SQL ขั้นสูง', priority: 'medium', dueDate: '2025-10-31', progress: 75, status: 'in-progress' },

        // emp-011: จารุ เจริญรัชต์
        { id: 'goal-031', employeeId: 'emp-011', goal: 'เรียนรู้ Business Intelligence', priority: 'high', dueDate: '2025-11-30', progress: 45, status: 'in-progress' },
        { id: 'goal-032', employeeId: 'emp-011', goal: 'พัฒนาเอกสาร BA', priority: 'high', dueDate: '2025-09-30', progress: 70, status: 'in-progress' },
        { id: 'goal-033', employeeId: 'emp-011', goal: 'ปรับปรุงการสื่อสาร', priority: 'medium', dueDate: '2025-10-31', progress: 60, status: 'in-progress' },

        // emp-012: ศรีนวล ธรรมกุล
        { id: 'goal-034', employeeId: 'emp-012', goal: 'เรียนรู้ Advanced UX Research', priority: 'high', dueDate: '2025-10-31', progress: 55, status: 'in-progress' },
        { id: 'goal-035', employeeId: 'emp-012', goal: 'สำเร็จการสำรวจ User ครั้งแรก', priority: 'high', dueDate: '2025-08-31', progress: 85, status: 'in-progress' },
        { id: 'goal-036', employeeId: 'emp-012', goal: 'ปรับปรุงทักษะ Data Analysis', priority: 'medium', dueDate: '2025-09-30', progress: 50, status: 'in-progress' },

        // emp-013: เอกพล พัฒนี
        { id: 'goal-037', employeeId: 'emp-013', goal: 'นำทีมออกแบบ', priority: 'high', dueDate: '2025-12-31', progress: 75, status: 'in-progress' },
        { id: 'goal-038', employeeId: 'emp-013', goal: 'สร้าง Design System ใจกว้าง', priority: 'high', dueDate: '2025-11-30', progress: 80, status: 'in-progress' },
        { id: 'goal-039', employeeId: 'emp-013', goal: 'สอน Design ให้ junior', priority: 'medium', dueDate: '2025-10-31', progress: 60, status: 'in-progress' },

        // emp-014: สมนึก ศุขสินธุ์
        { id: 'goal-040', employeeId: 'emp-014', goal: 'เรียนรู้ Content Strategy', priority: 'high', dueDate: '2025-09-30', progress: 50, status: 'in-progress' },
        { id: 'goal-041', employeeId: 'emp-014', goal: 'เขียนบทความ 50 บทความ', priority: 'high', dueDate: '2025-12-31', progress: 35, status: 'in-progress' },
        { id: 'goal-042', employeeId: 'emp-014', goal: 'ปรับปรุง SEO Skills', priority: 'medium', dueDate: '2025-10-31', progress: 65, status: 'in-progress' },

        // emp-015: วารีย์ สมบูรณ์
        { id: 'goal-043', employeeId: 'emp-015', goal: 'บริหารแคมเปญ 3 ครั้ง', priority: 'high', dueDate: '2025-12-31', progress: 50, status: 'in-progress' },
        { id: 'goal-044', employeeId: 'emp-015', goal: 'เรียนรู้ Digital Marketing', priority: 'high', dueDate: '2025-10-31', progress: 60, status: 'in-progress' },
        { id: 'goal-045', employeeId: 'emp-015', goal: 'นำทีมการตลาด', priority: 'medium', dueDate: '2025-11-30', progress: 70, status: 'in-progress' },

        // emp-016: บัญชา ชาตรี
        { id: 'goal-046', employeeId: 'emp-016', goal: 'เรียนรู้ Cloud Security', priority: 'high', dueDate: '2025-10-31', progress: 45, status: 'in-progress' },
        { id: 'goal-047', employeeId: 'emp-016', goal: 'บริหาร IT Infrastructure', priority: 'high', dueDate: '2025-12-31', progress: 70, status: 'in-progress' },
        { id: 'goal-048', employeeId: 'emp-016', goal: 'ปรับปรุงระบบความปลอดภัย', priority: 'high', dueDate: '2025-09-30', progress: 60, status: 'in-progress' },

        // emp-017: กิตติ ลิขิต
        { id: 'goal-049', employeeId: 'emp-017', goal: 'เขียน API Documentation', priority: 'high', dueDate: '2025-09-30', progress: 55, status: 'in-progress' },
        { id: 'goal-050', employeeId: 'emp-017', goal: 'สร้างแบบหลากหลายเทคนิค', priority: 'high', dueDate: '2025-10-31', progress: 45, status: 'in-progress' },
        { id: 'goal-051', employeeId: 'emp-017', goal: 'ปรับปรุงทักษะการเขียน', priority: 'medium', dueDate: '2025-11-30', progress: 65, status: 'in-progress' },

        // emp-018: ชนิดา รัตนกุล
        { id: 'goal-052', employeeId: 'emp-018', goal: 'พัฒนาโปรแกรมพนักงาน', priority: 'high', dueDate: '2025-12-31', progress: 60, status: 'in-progress' },
        { id: 'goal-053', employeeId: 'emp-018', goal: 'บรรลุการรักษาคนใจดี', priority: 'high', dueDate: '2025-11-30', progress: 75, status: 'in-progress' },
        { id: 'goal-054', employeeId: 'emp-018', goal: 'เรียนรู้ HR Strategy', priority: 'medium', dueDate: '2025-10-31', progress: 50, status: 'in-progress' },

        // emp-019: สมศาล ณ สกลนคร
        { id: 'goal-055', employeeId: 'emp-019', goal: 'เรียนรู้ Financial Forecasting', priority: 'high', dueDate: '2025-10-31', progress: 45, status: 'in-progress' },
        { id: 'goal-056', employeeId: 'emp-019', goal: 'วิเคราะห์งบประมาณ', priority: 'high', dueDate: '2025-09-30', progress: 70, status: 'in-progress' },
        { id: 'goal-057', employeeId: 'emp-019', goal: 'ปรับปรุง Excel Skills', priority: 'medium', dueDate: '2025-08-31', progress: 80, status: 'in-progress' },

        // emp-020: อนุชา มิตรวิจิตร
        { id: 'goal-058', employeeId: 'emp-020', goal: 'บริหารการปฏิบัติการ', priority: 'high', dueDate: '2025-12-31', progress: 70, status: 'in-progress' },
        { id: 'goal-059', employeeId: 'emp-020', goal: 'เรียนรู้ Lean Management', priority: 'high', dueDate: '2025-10-31', progress: 55, status: 'in-progress' },
        { id: 'goal-060', employeeId: 'emp-020', goal: 'ปรับปรุง Supply Chain', priority: 'medium', dueDate: '2025-11-30', progress: 60, status: 'in-progress' }
    ];

    // Initialize sample teams
    appState.teams = [
        {
            id: 'team-001',
            name: 'Backend Development',
            project: 'Mobile API Development',
            leaderId: 'emp-001',
            leaderName: 'สมชาย วรรณศรี',
            members: ['emp-001', 'emp-004', 'emp-008'],
            description: 'ทีมพัฒนา API สำหรับแอปพลิเคชันมือถือ',
            createdDate: '2025-01-15',
            status: 'active'
        },
        {
            id: 'team-002',
            name: 'Design Team',
            project: 'UI/UX Redesign',
            leaderId: 'emp-002',
            leaderName: 'สมหญิง นวลจันทร์',
            members: ['emp-002', 'emp-012', 'emp-013'],
            description: 'ออกแบบ UI/UX สำหรับผลิตภัณฑ์ใหม่',
            createdDate: '2025-02-01',
            status: 'active'
        },
        {
            id: 'team-003',
            name: 'Project Management',
            project: 'Q4 Initiative',
            leaderId: 'emp-003',
            leaderName: 'วิชัย มั่นคง',
            members: ['emp-003', 'emp-011', 'emp-015'],
            description: 'จัดการโครงการหลักขององค์กร',
            createdDate: '2024-10-01',
            status: 'active'
        },
        {
            id: 'team-004',
            name: 'Quality Assurance',
            project: 'Product Testing',
            leaderId: 'emp-005',
            leaderName: 'นิยา อาจารย์',
            members: ['emp-005', 'emp-009'],
            description: 'ทดสอบคุณภาพผลิตภัณฑ์',
            createdDate: '2025-01-20',
            status: 'active'
        }
    ];
}

/* ===== Internationalization (i18n) ===== */
const translations = {
    th: {
        'tagline': 'ระบบพัฒนาบุคลากรองค์กร',
        'login.emailLabel': 'อีเมล',
        'login.emailPlaceholder': 'กรอกอีเมล',
        'login.phoneLabel': 'เบอร์โทรศัพท์',
        'login.phonePlaceholder': 'กรอกเบอร์โทรศัพท์',
        'login.passwordLabel': 'รหัสผ่าน',
        'login.passwordPlaceholder': 'กรอกรหัสผ่าน',
        'btn.login': 'เข้าสู่ระบบ',
        'btn.logout': 'ออกจากระบบ',
        'btn.back': 'กลับ',
        'btn.save': 'บันทึก',
        'toast.loginSuccess': 'เข้าสู่ระบบสำเร็จ!',
        'toast.loggedOut': 'ออกจากระบบแล้ว',
        'org.title': 'แดชบอร์ดองค์กร',
        'org.subtitle': 'ติดตามการพัฒนาบุคลากรของคุณ',
        'stats.totalEmployees': 'คนทั้งหมด',
        'stats.avgProgress': 'ความก้าวหน้าเฉลี่ย',
        'stats.completedGoals': 'เป้าหมายที่สำเร็จ',
        'stats.skillGaps': 'ช่องว่างทักษะ',
        'tab.employees': 'บุคลากร',
        'tab.overview': 'ข้อมูลทั่วไป',
        'tab.experience': 'ประสบการณ์ทำงาน',
        'tab.skills': 'ทักษะ',
        'tab.analytics': 'วิเคราะห์',
        'tab.settings': 'ตั้งค่า',
        'tab.goals': 'เป้าหมาย',
        'tab.progress': 'ความก้าวหน้า',
        'tab.history': 'ประวัติ',
        'tab.recommendations': 'คำแนะนำ',
        'history.title': 'ประวัติการพัฒนา',
        'history.subtitle': 'เส้นทางการพัฒนาบุคลากรและทักษะของคุณ',
        'history.careerPath': 'เส้นทางการทำงาน',
        'history.positionsHeld': 'ตำแหน่งที่เคยดำรง',
        'history.departments': 'แผนกที่เคยอยู่',
        'history.skillProgress': 'ความก้าวหน้าด้านทักษะ',
        'table.name': 'ชื่อ',
        'table.phone': 'เบอร์โทรศัพท์',
        'table.role': 'ตำแหน่ง',
        'table.department': 'แผนก',
        'table.progress': 'ความก้าวหน้า',
        'table.skillGaps': 'ช่องว่างทักษะ',
        'table.status': 'สถานะปัจจุบัน',
        'table.actions': 'จัดการ',
        'tab.teams': 'จัดทีม',
        'teams.title': 'จัดทีมการทำงาน',
        'teams.createNew': '+ สร้างทีมใหม่',
        'teams.activeTeams': 'ทีมที่ทำงานอยู่',
        'teams.createTeam': 'สร้างทีมใหม่',
        'teams.teamName': 'ชื่อทีม',
        'teams.project': 'โครงการ',
        'teams.leader': 'ผู้นำทีม',
        'teams.members': 'สมาชิกทีม',
        'teams.description': 'คำอธิบาย',
        'teams.active': 'ทำงานอยู่',
        'teams.created': 'สร้างทีมสำเร็จ!',
        'teams.selectMembers': 'กรุณาเลือกสมาชิกทีมอย่างน้อย 1 คน',
        'teams.selectLeader': 'กรุณาเลือกผู้นำทีม',
        'teams.viewing': 'ดูรายละเอียดทีม',
        'teams.editing': 'แก้ไขทีม',
        'btn.create': 'สร้าง',
        'btn.cancel': 'ยกเลิก',
        'btn.view': 'ดู',
        'btn.edit': 'แก้ไข',
        'tab.compatibility': 'ความเข้ากันได้',
        'compatibility.title': 'วิเคราะห์ความเข้ากันได้',
        'compatibility.subtitle': 'หาพนักงานที่เหมาะแก่การทำงานด้วยกัน',
        'compatibility.selectEmployee1': 'เลือกพนักงานคนที่ 1',
        'compatibility.selectEmployee2': 'เลือกพนักงานคนที่ 2',
        'compatibility.swap': '🔄 สลับ',
        'compatibility.analyze': 'วิเคราะห์',
        'compatibility.overallScore': 'คะแนนความเข้ากันได้',
        'compatibility.details': 'รายละเอียดความเข้ากันได้',
        'compatibility.breakdown': 'การแยกวิเคราะห์',
        'compatibility.recommendations': 'คำแนะนำการจัดทีม',
        'compatibility.skills': 'ทักษะ',
        'compatibility.experience': 'ประสบการณ์',
        'compatibility.diversity': 'ความหลากหลาย',
        'compatibility.matrix': 'เมทริกซ์ความเข้ากันได้องค์กร',
        'compatibility.selectBoth': 'กรุณาเลือกพนักงานทั้งสองคน',
        'compatibility.selectDifferent': 'กรุณาเลือกพนักงานคนละคน',
        'compatibility.excellent': 'ยอดเยี่ยม',
        'compatibility.good': 'ดี',
        'compatibility.poor': 'ต้องปรับปรุง',
        'skills.matrix': 'เมทริกซ์ทักษะองค์กร',
        'skills.current': 'ทักษะปัจจุบัน',
        'skills.target': 'ทักษะเป้าหมาย',
        'analytics.progress': 'ความก้าวหน้าโดยรวม',
        'analytics.topSkills': 'ทักษะชั้นนำ',
        'analytics.skillGaps': 'ช่องว่างทักษะชั้นนำ',
        'analytics.goalsCompletion': 'การสำเร็จเป้าหมาย',
        'settings.organization': 'ตั้งค่าองค์กร',
        'settings.orgName': 'ชื่อองค์กร',
        'settings.industry': 'อุตสาหกรรม',
        'goals.developmentPlan': 'แผนการพัฒนา',
        'progress.timeline': 'ลำดับเวลาความก้าวหน้า',
        'recommendations.title': 'คำแนะนำการพัฒนา',
        'myDevelopment.title': 'แผนพัฒนาของฉัน',
        'myDevelopment.subtitle': 'ติดตามความก้าวหน้าด้านทักษะของคุณ',
        'myDevelopment.overallProgress': 'ความก้าวหน้าโดยรวม',
        'myDevelopment.skillsAcquired': 'ทักษะที่ได้มา',
        'myDevelopment.goalsCompleted': 'เป้าหมายที่สำเร็จ',
        'myDevelopment.nextMilestone': 'ไมล์สโตนถัดไป',
        'myDevelopment.skillsProgress': 'ความก้าวหน้าของทักษะ',
        'myDevelopment.goals': 'เป้าหมายและไมล์สโตน',
        'myDevelopment.personalizedRecommendations': 'คำแนะนำส่วนตัว',
        'myDevelopment.outOf': 'จาก',
        'btn.viewFull': 'ดูโปรไฟล์เต็ม',
        'btn.close': 'ปิด',
        'modal.careerPath': 'เส้นทางการทำงาน',
        'modal.skillProgress': 'ความก้าวหน้าทักษะ'
    },
    en: {
        'tagline': 'Employee Development & Progress Tracking',
        'login.emailLabel': 'Email',
        'login.emailPlaceholder': 'Enter email',
        'login.phoneLabel': 'Phone Number',
        'login.phonePlaceholder': 'Enter phone number',
        'login.passwordLabel': 'Password',
        'login.passwordPlaceholder': 'Enter password',
        'btn.login': 'Login',
        'btn.logout': 'Logout',
        'btn.back': 'Back',
        'btn.save': 'Save',
        'toast.loginSuccess': 'Login successful!',
        'toast.loggedOut': 'Logged out',
        'org.title': 'Organization Dashboard',
        'org.subtitle': 'Track your employee development',
        'stats.totalEmployees': 'Total Employees',
        'stats.avgProgress': 'Average Progress',
        'stats.completedGoals': 'Completed Goals',
        'stats.skillGaps': 'Skill Gaps',
        'tab.employees': 'Employees',
        'tab.overview': 'Overview',
        'tab.experience': 'Experience',
        'tab.skills': 'Skills & Dev',
        'tab.analytics': 'Analytics',
        'tab.settings': 'Settings',
        'tab.goals': 'Goals',
        'tab.progress': 'Progress',
        'tab.history': 'History',
        'tab.recommendations': 'Recommendations',
        'history.title': 'Development History',
        'history.subtitle': 'Your career path and skill development journey',
        'history.careerPath': 'Career Path',
        'history.positionsHeld': 'Positions Held',
        'history.departments': 'Departments Worked',
        'history.skillProgress': 'Skill Development Progress',
        'table.name': 'Name',
        'table.phone': 'Phone Number',
        'table.role': 'Role',
        'table.department': 'Department',
        'table.progress': 'Progress',
        'table.skillGaps': 'Skill Gaps',
        'table.status': 'Current Status',
        'table.actions': 'Actions',
        'tab.teams': 'Team Formation',
        'teams.title': 'Team Formation',
        'teams.createNew': '+ Create New Team',
        'teams.activeTeams': 'Active Teams',
        'teams.createTeam': 'Create New Team',
        'teams.teamName': 'Team Name',
        'teams.project': 'Project',
        'teams.leader': 'Team Leader',
        'teams.members': 'Team Members',
        'teams.description': 'Description',
        'teams.active': 'Active',
        'teams.created': 'Team created successfully!',
        'teams.selectMembers': 'Please select at least one team member',
        'teams.selectLeader': 'Please select a team leader',
        'teams.viewing': 'Viewing team',
        'teams.editing': 'Editing team',
        'btn.create': 'Create',
        'btn.cancel': 'Cancel',
        'btn.view': 'View',
        'btn.edit': 'Edit',
        'tab.compatibility': 'Compatibility',
        'compatibility.title': 'Compatibility Analysis',
        'compatibility.subtitle': 'Find employees suitable to work together',
        'compatibility.selectEmployee1': 'Select Employee 1',
        'compatibility.selectEmployee2': 'Select Employee 2',
        'compatibility.swap': '🔄 Swap',
        'compatibility.analyze': 'Analyze',
        'compatibility.overallScore': 'Compatibility Score',
        'compatibility.details': 'Compatibility Details',
        'compatibility.breakdown': 'Breakdown Analysis',
        'compatibility.recommendations': 'Team Formation Recommendations',
        'compatibility.skills': 'Skills',
        'compatibility.experience': 'Experience',
        'compatibility.diversity': 'Diversity',
        'compatibility.matrix': 'Organization Compatibility Matrix',
        'compatibility.selectBoth': 'Please select both employees',
        'compatibility.selectDifferent': 'Please select different employees',
        'compatibility.excellent': 'Excellent',
        'compatibility.good': 'Good',
        'compatibility.poor': 'Needs Improvement',
        'skills.matrix': 'Organization Skills Matrix',
        'skills.current': 'Current Skills',
        'skills.target': 'Target Skills',
        'analytics.progress': 'Overall Progress',
        'analytics.topSkills': 'Top Skills',
        'analytics.skillGaps': 'Top Skill Gaps',
        'analytics.goalsCompletion': 'Goals Completion',
        'settings.organization': 'Organization Settings',
        'settings.orgName': 'Organization Name',
        'settings.industry': 'Industry',
        'goals.developmentPlan': 'Development Plan',
        'progress.timeline': 'Progress Timeline',
        'recommendations.title': 'Development Recommendations',
        'myDevelopment.title': 'My Development Plan',
        'myDevelopment.subtitle': 'Track your skill progress',
        'myDevelopment.overallProgress': 'Overall Progress',
        'myDevelopment.skillsAcquired': 'Skills Acquired',
        'myDevelopment.goalsCompleted': 'Goals Completed',
        'myDevelopment.nextMilestone': 'Next Milestone',
        'myDevelopment.skillsProgress': 'Skills Progress',
        'myDevelopment.goals': 'Goals & Milestones',
        'myDevelopment.personalizedRecommendations': 'Personalized Recommendations',
        'myDevelopment.outOf': 'out of',
        'btn.viewFull': 'View Full Profile',
        'btn.close': 'Close',
        'modal.careerPath': 'Career Path',
        'modal.skillProgress': 'Skill Development Progress'
    }
};

function t(key) {
    const lang = appState.language || 'th';
    const dict = translations[lang] || translations.th;
    return dict[key] || key;
}

/* ===== Language Switching ===== */
document.getElementById('lang-th')?.addEventListener('click', () => {
    appState.language = 'th';
    document.getElementById('lang-th').classList.add('active');
    document.getElementById('lang-en').classList.remove('active');
    applyLanguage();
});

document.getElementById('lang-en')?.addEventListener('click', () => {
    appState.language = 'en';
    document.getElementById('lang-en').classList.add('active');
    document.getElementById('lang-th').classList.remove('active');
    applyLanguage();
});

function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.placeholder = t(key);
    });

    document.querySelectorAll('[data-i18n-label]').forEach(el => {
        const key = el.getAttribute('data-i18n-label');
        el.textContent = t(key);
    });
}

/* ===== Toast Messages ===== */
function showToast(message, type = 'success') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showSuccessMessage(message) {
    showToast(message, 'success');
}

function showErrorMessage(message) {
    showToast(message, 'error');
}

/* ===== Tab Management ===== */
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const tabName = e.target.dataset.tab;

        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Deactivate all buttons
        document.querySelectorAll('.tab-btn').forEach(b => {
            b.classList.remove('active');
        });

        // Show selected tab
        const tabContent = document.getElementById(tabName + '-tab');
        if (tabContent) {
            tabContent.classList.add('active');
            e.target.classList.add('active');
        }

        // Special handling for teams tab
        if (tabName === 'teams') {
            updateTeamsDisplay();
        }
    });
});

/* ===== Initialization ===== */
document.addEventListener('DOMContentLoaded', () => {
    applyLanguage();

    // Add keyboard event for modal escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('quick-history-modal');
            if (modal && modal.style.display !== 'none') {
                closeQuickHistoryModal();
            }
        }
    });

    console.log('SkillTrack App Initialized ✨');
});

// Make functions global for onclick handlers
window.viewEmployeeProfile = viewEmployeeProfile;
window.showPage = showPage;
window.viewTeamDetail = viewTeamDetail;
window.editTeam = editTeam;
window.viewQuickHistory = viewQuickHistory;
window.closeQuickHistoryModal = closeQuickHistoryModal;
window.viewFullProfile = viewFullProfile;

// Global transition timeout tracker to prevent race conditions
let pageTransitionTimeout = null;


