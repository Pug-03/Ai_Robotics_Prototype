// ===== Application State =====
const appState = {
    currentPage: 'auth',
    language: 'th',
    currentUser: null,
    teamProfile: null,
    matches: [],
    filteredMatches: [],
    weights: {
        technical: 40,
        personality: 35,
        collaboration: 25
    }
};

// ===== Page Navigation =====
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    appState.currentPage = pageId;
}

// ===== Authentication Page =====
const authTabs = document.querySelectorAll('.tab-btn');
const authForms = document.querySelectorAll('.auth-form');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;

        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        authForms.forEach(form => {
            form.classList.remove('active');
            if (form.id === `${targetTab}-form`) {
                form.classList.add('active');
            }
        });
    });
});

// Login Form
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Simulate login
    appState.currentUser = {
        name: 'ผู้ใช้งาน',
        email: email
    };

    showSuccessMessage(t('toast.loginSuccess'));
    setTimeout(() => {
        showPage('team-creation-page');
        document.getElementById('user-name').innerHTML = t('greetingHtml').replace('{name}', `<strong>${appState.currentUser.name}</strong>`);
    }, 1000);
});

// Email/Phone Login Buttons
document.getElementById('email-login-btn').addEventListener('click', () => {
    showSuccessMessage(t('toast.openEmailLogin'));
    // In real app, would open email verification flow
});

document.getElementById('phone-login-btn').addEventListener('click', () => {
    showSuccessMessage(t('toast.openPhoneLogin'));
    // In real app, would open phone verification flow
});

// Register Method Tabs
const methodBtns = document.querySelectorAll('.method-btn');
const registerFields = document.querySelectorAll('.register-fields');

methodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const method = btn.dataset.method;

        methodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        registerFields.forEach(field => {
            field.classList.remove('active');
            if (field.id === `${method}-register-fields`) {
                field.classList.add('active');
            }
        });
    });
});

// Send Verification Codes
document.getElementById('send-email-code').addEventListener('click', function () {
    const email = document.getElementById('register-email').value;
    if (!email) {
        showErrorMessage(t('error.enterEmail'));
        return;
    }

    this.textContent = t('btn.sending');
    this.disabled = true;

    setTimeout(() => {
        this.textContent = t('btn.sent');
        showSuccessMessage(t('toast.emailCodeSent'));
        document.querySelector('#email-register-fields .verification-group').style.display = 'block';
        document.getElementById('password-field').style.display = 'block';
    }, 1500);
});

document.getElementById('send-phone-code').addEventListener('click', function () {
    const phone = document.getElementById('register-phone').value;
    if (!phone) {
        showErrorMessage(t('error.enterPhone'));
        return;
    }

    this.textContent = t('btn.sending');
    this.disabled = true;

    setTimeout(() => {
        this.textContent = t('btn.sent');
        showSuccessMessage(t('toast.phoneCodeSent'));
        document.querySelector('#phone-register-fields .verification-group').style.display = 'block';
        document.getElementById('password-field').style.display = 'block';
    }, 1500);
});

// Register Form
document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fullname = document.getElementById('register-fullname').value;
    const nickname = document.getElementById('register-nickname').value;

    appState.currentUser = {
        name: nickname || fullname.split(' ')[0],
        fullname: fullname
    };

    showSuccessMessage(t('toast.registerSuccess'));
    setTimeout(() => {
        showPage('team-creation-page');
        document.getElementById('user-name').innerHTML = t('greetingHtml').replace('{name}', `<strong>${appState.currentUser.name}</strong>`);
    }, 1000);
});

// ===== Team Creation Page =====
document.getElementById('create-team-btn').addEventListener('click', () => {
    document.querySelector('.welcome-section').style.display = 'none';
    document.getElementById('team-form-section').style.display = 'block';
});

document.getElementById('team-creation-form').addEventListener('submit', (e) => {
    e.preventDefault();

    appState.teamProfile = {
        mySkills: document.getElementById('my-skills').value,
        desiredSkills: document.getElementById('desired-skills').value,
        personality: document.getElementById('personality').value,
        role: document.getElementById('role').value
    };

    // Capture weights
    appState.weights = {
        technical: parseInt(document.getElementById('technical-weight').value),
        personality: parseInt(document.getElementById('personality-weight').value),
        collaboration: parseInt(document.getElementById('collaboration-weight').value)
    };

    showSuccessMessage(t('toast.searchingMatches'));

    setTimeout(() => {
        generateMatches();
        showPage('matches-page');
    }, 2000);
});

// Logout Buttons
document.getElementById('logout-btn').addEventListener('click', logout);
document.getElementById('logout-btn-2').addEventListener('click', logout);

function logout() {
    appState.currentUser = null;
    appState.teamProfile = null;
    appState.matches = [];
    showPage('auth-page');
    document.getElementById('team-form-section').style.display = 'none';
    document.querySelector('.welcome-section').style.display = 'block';
    document.getElementById('team-creation-form').reset();
    showSuccessMessage(t('toast.loggedOut'));
}

// Back to Dashboard
document.getElementById('back-to-dashboard').addEventListener('click', () => {
    showPage('team-creation-page');
});

// ===== Matches Page =====
function generateMatches() {
    const firstNames_th = ['สมชาย', 'สมหญิง', 'วิชัย', 'ประภา', 'ธนา', 'นิภา', 'อนุชา', 'สุดา', 'พงศ์', 'วรรณา',
        'ชัยวัฒน์', 'มาลี', 'ธีระ', 'ปิยะ', 'สุรชัย', 'นภา', 'วีระ', 'สาวิตรี', 'ประเสริฐ', 'ชนิดา',
        'อภิชาติ', 'กนกวรรณ', 'ศักดิ์', 'พิมพ์', 'ณัฐ', 'ญาณิน', 'ภูมิ', 'ธัญญา', 'รัชต์', 'อรุณี'];

    const firstNames_en = ['Sam', 'Sophie', 'Victor', 'Prava', 'Dhana', 'Nina', 'Anucha', 'Suda', 'Pong', 'Wanna',
        'Chaiwat', 'Mali', 'Teera', 'Piya', 'Surachai', 'Napa', 'Wira', 'Savitra', 'Prasert', 'Chanida',
        'Apichat', 'Kanokwan', 'Sak', 'Pim', 'Nat', 'Yanin', 'Poom', 'Thanya', 'Ratch', 'Arunee'];

    const roles_th = ['นักพัฒนา Frontend', 'นักพัฒนา Backend', 'UX/UI Designer', 'Product Manager',
        'Data Analyst', 'DevOps Engineer', 'Marketing Specialist', 'Business Analyst',
        'Mobile Developer', 'QA Engineer', 'System Architect', 'Scrum Master'];

    const roles_en = ['Frontend Developer', 'Backend Developer', 'UX/UI Designer', 'Product Manager',
        'Data Analyst', 'DevOps Engineer', 'Marketing Specialist', 'Business Analyst',
        'Mobile Developer', 'QA Engineer', 'System Architect', 'Scrum Master'];

    const skills_th = ['JavaScript', 'Python', 'React', 'Node.js', 'UI/UX Design', 'Data Analysis',
        'การจัดการโครงการ', 'Agile', 'SQL', 'AWS', 'Docker', 'Figma', 'TypeScript',
        'Vue.js', 'Machine Learning', 'Marketing', 'SEO', 'Content Writing'];

    const skills_en = ['JavaScript', 'Python', 'React', 'Node.js', 'UI/UX Design', 'Data Analysis',
        'Project Management', 'Agile', 'SQL', 'AWS', 'Docker', 'Figma', 'TypeScript',
        'Vue.js', 'Machine Learning', 'Marketing', 'SEO', 'Content Writing'];

    const companies_en = ['Google', 'Microsoft', 'Apple', 'Amazon', 'Meta', 'LINE', 'Grab', 'Shopee',
        'Agoda', 'SCB', 'Kasikorn Bank', 'CP Group', 'PTT', 'True Digital', 'AIS', 'DTAC'];

    const companies_th = ['Google', 'Microsoft', 'Apple', 'Amazon', 'Facebook', 'LINE', 'Grab', 'Shopee',
        'Agoda', 'SCB', 'ธนาคารกสิกรไทย', 'CP Group', 'PTT', 'True Digital', 'AIS', 'DTAC'];

    const projects_th = [
        'ระบบ E-commerce ขนาดใหญ่',
        'แอปพลิเคชันมือถือสำหรับธนาคาร',
        'ระบบ CRM องค์กร',
        'แพลตฟอร์ม Social Media',
        'ระบบ Analytics แบบ Real-time',
        'เว็บไซต์ E-learning',
        'ระบบจัดการคลังสินค้า',
        'แอป Delivery Service',
        'ระบบ HR Management',
        'แพลตฟอร์ม Marketplace'
    ];

    const projects_en = [
        'Large-scale E-commerce platform',
        'Mobile banking app',
        'Enterprise CRM system',
        'Social media platform',
        'Real-time analytics system',
        'E-learning website',
        'Inventory management system',
        'Delivery service app',
        'HR management system',
        'Marketplace platform'
    ];

    const firstNames = appState.language === 'en' ? firstNames_en : firstNames_th;
    const roles = appState.language === 'en' ? roles_en : roles_th;
    const skills = appState.language === 'en' ? skills_en : skills_th;
    const companies = appState.language === 'en' ? companies_en : companies_th;
    const projects = appState.language === 'en' ? projects_en : projects_th;

    appState.matches = [];

    for (let i = 0; i < 30; i++) {
        const technicalScore = Math.floor(Math.random() * 40) + 60; // 60-100
        const personalityScore = Math.floor(Math.random() * 40) + 60;
        const collaborationScore = Math.floor(Math.random() * 40) + 60;
        const overallScore = Math.floor((technicalScore + personalityScore + collaborationScore) / 3);

        let compatibility;
        if (overallScore >= 85) compatibility = 'excellent';
        else if (overallScore >= 70) compatibility = 'good';
        else compatibility = 'poor';

        const numSkills = Math.floor(Math.random() * 4) + 3;
        const personSkills = [];
        for (let j = 0; j < numSkills; j++) {
            const skill = skills[Math.floor(Math.random() * skills.length)];
            if (!personSkills.includes(skill)) {
                personSkills.push(skill);
            }
        }

        // Generate work experience
        const yearsOfExperience = Math.floor(Math.random() * 10) + 1; // 1-10 years
        const numCompanies = Math.min(Math.floor(yearsOfExperience / 2) + 1, 3); // 1-3 companies
        const workHistory = [];

        for (let k = 0; k < numCompanies; k++) {
            const company = companies[Math.floor(Math.random() * companies.length)];
            const project = projects[Math.floor(Math.random() * projects.length)];
            const duration = Math.floor(Math.random() * 3) + 1; // 1-3 years

            workHistory.push({
                company: company,
                position: roles[Math.floor(Math.random() * roles.length)],
                duration: `${duration} ปี`,
                project: project
            });
        }

        appState.matches.push({
            id: i + 1,
            name: firstNames[i],
            role: roles[Math.floor(Math.random() * roles.length)],
            compatibility: compatibility,
            overallScore: overallScore,
            technicalScore: technicalScore,
            personalityScore: personalityScore,
            collaborationScore: collaborationScore,
            skills: personSkills,
            yearsOfExperience: yearsOfExperience,
            workHistory: workHistory
        });
    }

    // Sort by overall score
    appState.matches.sort((a, b) => b.overallScore - a.overallScore);

    // Store filtered matches for search
    appState.filteredMatches = [...appState.matches];

    // Update filter counts based on actual data
    updateFilterCounts();

    displayMatches('all');
}

// Function to update filter button counts
function updateFilterCounts() {
    const excellentCount = appState.matches.filter(m => m.compatibility === 'excellent').length;
    const goodCount = appState.matches.filter(m => m.compatibility === 'good').length;
    const poorCount = appState.matches.filter(m => m.compatibility === 'poor').length;
    const totalCount = appState.matches.length;

    // Update the counts in the filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        const filter = btn.dataset.filter;
        const countSpan = btn.querySelector('.count');

        if (filter === 'all') {
            countSpan.textContent = totalCount;
        } else if (filter === 'excellent') {
            countSpan.textContent = excellentCount;
        } else if (filter === 'good') {
            countSpan.textContent = goodCount;
        } else if (filter === 'poor') {
            countSpan.textContent = poorCount;
        }
    });

    // Update subtitle
    document.querySelector('.matches-section .subtitle').textContent =
        `เราพบผู้ที่เหมาะสมกับคุณ ${totalCount} คน (เหมาะสมมาก ${excellentCount} คน, เหมาะสมพอใช้ ${goodCount} คน, ไม่เหมาะสม ${poorCount} คน)`;
}

function displayMatches(filter) {
    // Keep filter counts in sync with the current data
    updateFilterCounts();

    const matchesGrid = document.getElementById('matches-grid');
    matchesGrid.innerHTML = '';

    let displayMatches = appState.filteredMatches;
    if (filter !== 'all') {
        displayMatches = appState.filteredMatches.filter(m => m.compatibility === filter);
    }

    if (displayMatches.length === 0) {
        matchesGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
            ${t('noResults') || 'ไม่พบผลลัพธ์'}
        </div>`;
        return;
    }

    displayMatches.forEach(match => {
        const card = createMatchCard(match);
        matchesGrid.appendChild(card);
    });

    // Animate cards
    setTimeout(() => {
        document.querySelectorAll('.match-card').forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.transition = 'all 0.5s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
            }, index * 50);
        });
    }, 100);
}

function createMatchCard(match) {
    const card = document.createElement('div');
    card.className = `match-card ${match.compatibility}`;
    card.dataset.matchId = match.id;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${match.name}, ${match.role}, compatibility ${match.overallScore}%`);

    const initials = match.name.charAt(0);

    const expText = appState.language === 'en' ? `${match.yearsOfExperience} years` : `${match.yearsOfExperience} ปี`;
    const compatibilityLabel = t('compatibility');

    card.innerHTML = `
        <div class="match-header">
            <div class="avatar" aria-label="Avatar">${initials}</div>
            <div class="match-info">
                <h3>${match.name}</h3>
                <p>${match.role}</p>
                <p class="experience-text">${expText}</p>
            </div>
        </div>
        <div class="compatibility-bar">
            <div class="compatibility-label">
                <span>${compatibilityLabel}</span>
                <span>${match.overallScore}%</span>
            </div>
            <div class="bar-container">
                <div class="bar-fill" style="width: ${match.overallScore}%"></div>
            </div>
        </div>
        <div class="skills-preview">
            ${match.skills.slice(0, 3).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            ${match.skills.length > 3 ? `<span class="skill-tag">+${match.skills.length - 3}</span>` : ''}
        </div>
    `;

    const openDetail = () => showMatchDetail(match);
    card.addEventListener('click', openDetail);
    card.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetail();
        }
    });

    return card;
}

// Filter Buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        displayMatches(btn.dataset.filter);
    });
});

// Weight sliders
const technicalSlider = document.getElementById('technical-weight');
const personalitySlider = document.getElementById('personality-weight');
const collaborationSlider = document.getElementById('collaboration-weight');
const weightTotalEl = document.getElementById('weight-total');
const submitTeamBtn = document.getElementById('submit-team-btn');
const weightValidationMsg = document.getElementById('weight-validation-message');

function updateWeightTotal() {
    const tech = parseInt(technicalSlider.value);
    const pers = parseInt(personalitySlider.value);
    const coll = parseInt(collaborationSlider.value);
    const total = tech + pers + coll;
    
    document.getElementById('technical-weight-value').textContent = tech + '%';
    document.getElementById('personality-weight-value').textContent = pers + '%';
    document.getElementById('collaboration-weight-value').textContent = coll + '%';
    weightTotalEl.textContent = total + '%';
    
    if (total < 100) {
        weightTotalEl.parentElement.style.color = '#ff5858';
        if (submitTeamBtn) submitTeamBtn.disabled = true;
        if (weightValidationMsg) {
            weightValidationMsg.style.display = 'block';
            weightValidationMsg.textContent = 'น้ำหนักรวมต้องเท่ากับ 100%';
        }
    } else if (total > 100) {
        weightTotalEl.parentElement.style.color = '#fee140';
        if (submitTeamBtn) submitTeamBtn.disabled = true;
        if (weightValidationMsg) {
            weightValidationMsg.style.display = 'block';
            weightValidationMsg.textContent = 'น้ำหนักรวมต้องเท่ากับ 100%';
        }
    } else {
        weightTotalEl.parentElement.style.color = '#43e97b';
        if (submitTeamBtn) submitTeamBtn.disabled = false;
        if (weightValidationMsg) {
            weightValidationMsg.style.display = 'none';
            weightValidationMsg.textContent = '';
        }
    }
}

[technicalSlider, personalitySlider, collaborationSlider].forEach(slider => {
    if (slider) {
        slider.addEventListener('input', updateWeightTotal);
    }
});

if (technicalSlider) updateWeightTotal();

// Search and Filter
const expMinInput = document.getElementById('exp-min');
const expMaxInput = document.getElementById('exp-max');
let expErrorMsg = document.getElementById('exp-error-message');
if (!expErrorMsg && expMaxInput) {
    expErrorMsg = document.createElement('div');
    expErrorMsg.id = 'exp-error-message';
    expErrorMsg.className = 'validation-message';
    expErrorMsg.style.display = 'none';
    expErrorMsg.style.color = '#d32f2f';
    expErrorMsg.style.marginTop = '4px';
    expErrorMsg.setAttribute('aria-live', 'polite');
    expMaxInput.parentNode.appendChild(expErrorMsg);
}
const searchBox = document.getElementById('search-box');
const filterToggle = document.getElementById('filter-toggle');
const advancedFilters = document.getElementById('advanced-filters');
const applyFiltersBtn = document.getElementById('apply-filters');

if (filterToggle) {
    filterToggle.addEventListener('click', () => {
        advancedFilters.style.display = advancedFilters.style.display === 'none' ? 'grid' : 'none';
        filterToggle.classList.toggle('active');
        filterToggle.setAttribute('aria-expanded', filterToggle.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    });
}

function performSearch() {
    const searchTerm = (searchBox?.value || '').toLowerCase();
    const skillFilter = (document.getElementById('skill-filter')?.value || '').toLowerCase();
    const expMin = parseInt(document.getElementById('exp-min')?.value || 0);
    const expMax = parseInt(document.getElementById('exp-max')?.value || 20);
    const sortBy = document.getElementById('sort-select')?.value || 'score';

    let results = appState.matches.filter(match => {
        const matchesSearch = searchTerm === '' || 
            match.name.toLowerCase().includes(searchTerm) ||
            match.role.toLowerCase().includes(searchTerm);
        
        const matchesSkill = skillFilter === '' || 
            match.skills.some(s => s.toLowerCase().includes(skillFilter));
        
        const matchesExp = match.yearsOfExperience >= expMin && match.yearsOfExperience <= expMax;

        return matchesSearch && matchesSkill && matchesExp;
    });

    // Apply sorting
    if (sortBy === 'experience') {
        results.sort((a, b) => b.yearsOfExperience - a.yearsOfExperience);
    } else if (sortBy === 'name') {
        results.sort((a, b) => a.name.localeCompare(b.name, 'th'));
    } else {
        results.sort((a, b) => b.overallScore - a.overallScore);
    }

    appState.filteredMatches = results;
    displayMatches('all');
}

function saveSearchState() {
    const state = {
        search: searchBox?.value || '',
        skill: document.getElementById('skill-filter')?.value || '',
        expMin: expMinInput?.value || '',
        expMax: expMaxInput?.value || '',
        sort: document.getElementById('sort-select')?.value || 'score'
    };
    localStorage.setItem('teamMatchSearchState', JSON.stringify(state));
}

function restoreSearchState() {
    const state = JSON.parse(localStorage.getItem('teamMatchSearchState') || '{}');
    if (searchBox && state.search !== undefined) searchBox.value = state.search;
    const skillFilter = document.getElementById('skill-filter');
    if (skillFilter && state.skill !== undefined) skillFilter.value = state.skill;
    if (expMinInput && state.expMin !== undefined) expMinInput.value = state.expMin;
    if (expMaxInput && state.expMax !== undefined) expMaxInput.value = state.expMax;
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect && state.sort !== undefined) sortSelect.value = state.sort;
}

if (searchBox) searchBox.addEventListener('input', () => { performSearch(); saveSearchState(); });
if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', (e) => {
        if (expMinInput && expMaxInput) {
            const min = parseInt(expMinInput.value);
            const max = parseInt(expMaxInput.value);
            if (isNaN(min) || isNaN(max) || min < 0 || max < 0 || min > max) {
                expErrorMsg.textContent = 'ช่วงประสบการณ์ไม่ถูกต้อง';
                expErrorMsg.style.display = 'block';
                e.preventDefault();
                return;
            } else {
                expErrorMsg.style.display = 'none';
                expErrorMsg.textContent = '';
            }
        }
        performSearch();
        saveSearchState();
    });
}

window.addEventListener('DOMContentLoaded', restoreSearchState);
if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', (e) => {
        if (expMinInput && expMaxInput) {
            const min = parseInt(expMinInput.value);
            const max = parseInt(expMaxInput.value);
            if (isNaN(min) || isNaN(max) || min < 0 || max < 0 || min > max) {
                expErrorMsg.textContent = 'ช่วงประสบการณ์ไม่ถูกต้อง';
                expErrorMsg.style.display = 'block';
                e.preventDefault();
                return;
            } else {
                expErrorMsg.style.display = 'none';
                expErrorMsg.textContent = '';
            }
        }
        performSearch();
    });
}

// ===== Match Detail Modal =====
function showMatchDetail(match) {
    const modal = document.getElementById('match-modal');
    const initials = match.name.charAt(0);

    document.getElementById('modal-avatar').textContent = initials;
    document.getElementById('modal-name').textContent = match.name;
    document.getElementById('modal-role').textContent = match.role;
    document.getElementById('modal-score').textContent = `${match.overallScore}%`;

    // Animate progress circle
    const circle = document.getElementById('progress-circle');
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (match.overallScore / 100) * circumference;

    setTimeout(() => {
        circle.style.strokeDashoffset = offset;
    }, 300);

    // Update breakdown percentages
    document.getElementById('skills-percent').textContent = `${match.technicalScore}%`;
    document.getElementById('personality-percent').textContent = `${match.personalityScore}%`;
    document.getElementById('collaboration-percent').textContent = `${match.collaborationScore}%`;

    // Draw pie chart
    drawPieChart(match.technicalScore, match.personalityScore, match.collaborationScore);

    // Display work experience
    const experienceYearsContainer = document.getElementById('modal-experience-years');
    const expBadgeText = appState.language === 'en'
        ? `${match.yearsOfExperience} years experience`
        : `${match.yearsOfExperience} ปีประสบการณ์`;
    experienceYearsContainer.innerHTML = `
        <div class="experience-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
            <span>${expBadgeText}</span>
        </div>
    `;

    // Display work history
    const workHistoryContainer = document.getElementById('modal-work-history');
    // Show detailed timeline items
    workHistoryContainer.innerHTML = match.workHistory.map((work, index) => `
        <div class="work-item">
            <div class="work-timeline">
                <div class="timeline-dot"></div>
                ${index < match.workHistory.length - 1 ? '<div class="timeline-line"></div>' : ''}
            </div>
            <div class="work-details">
                <h4>${work.position}</h4>
                <p class="company-name">${work.company}</p>
                <p class="work-duration">${work.duration}</p>
                <p class="work-project">${t('projectLabel')} ${work.project}</p>
            </div>
        </div>
    `).join('');

    // Also present a concise experience summary paragraph for easier reading
    const workSummary = match.workHistory.map(w => {
        if (appState.language === 'en') {
            return `${w.position} at ${w.company} (${w.duration}) — ${t('projectLabel')} ${w.project}`;
        }
        return `${w.position} ที่ ${w.company} (${w.duration}) — ${t('projectLabel')} ${w.project}`;
    }).join(' • ');
    const existingSummary = document.getElementById('modal-work-summary');
    if (existingSummary) {
        existingSummary.textContent = workSummary;
    } else {
        const summaryEl = document.createElement('div');
        summaryEl.id = 'modal-work-summary';
        summaryEl.style.margin = '12px 0';
        summaryEl.style.color = 'var(--text-secondary)';
        summaryEl.textContent = workSummary;
        workHistoryContainer.parentNode.insertBefore(summaryEl, workHistoryContainer);
    }

    // Display skills
    const skillsContainer = document.getElementById('modal-skills');
    skillsContainer.innerHTML = match.skills.map(skill =>
        `<span class="skill-tag" title="${skill}">${skill}</span>`
    ).join('');

    // Save last focused element
    window._lastFocusedElement = document.activeElement;
    modal.classList.add('active');
    // Focus first focusable element in modal
    setTimeout(() => {
        const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusables.length) focusables[0].focus();
    }, 50);
}

function drawPieChart(technical, personality, collaboration) {
    const svg = document.getElementById('pie-chart');
    svg.innerHTML = '';

    const total = technical + personality + collaboration;
    const radius = 100;
    const centerX = 150;
    const centerY = 150;

    const colors = ['#667eea', '#f093fb', '#4facfe'];
    const values = [technical, personality, collaboration];

    let currentAngle = -90;

    values.forEach((value, index) => {
        const percentage = value / total;
        const angle = percentage * 360;
        const endAngle = currentAngle + angle;

        const startX = centerX + radius * Math.cos((currentAngle * Math.PI) / 180);
        const startY = centerY + radius * Math.sin((currentAngle * Math.PI) / 180);
        const endX = centerX + radius * Math.cos((endAngle * Math.PI) / 180);
        const endY = centerY + radius * Math.sin((endAngle * Math.PI) / 180);

        const largeArcFlag = angle > 180 ? 1 : 0;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = [
            `M ${centerX} ${centerY}`,
            `L ${startX} ${startY}`,
            `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            'Z'
        ].join(' ');

        path.setAttribute('d', d);
        path.setAttribute('fill', colors[index]);
        path.setAttribute('opacity', '0');

        svg.appendChild(path);

        // Animate
        setTimeout(() => {
            path.style.transition = 'opacity 0.5s ease';
            path.setAttribute('opacity', '1');
        }, index * 200);

        currentAngle = endAngle;
    });
}

// Close Modal
document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('match-modal').classList.remove('active');
    // Restore focus to last focused element
    if (window._lastFocusedElement) {
        window._lastFocusedElement.focus();
        window._lastFocusedElement = null;
    }
});

document.getElementById('match-modal').addEventListener('click', (e) => {
    if (e.target.id === 'match-modal') {
        document.getElementById('match-modal').classList.remove('active');
        // Restore focus to last focused element
        if (window._lastFocusedElement) {
            window._lastFocusedElement.focus();
            window._lastFocusedElement = null;
        }
    }
});

// Keyboard escape to close modal
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('match-modal');
    if (modal.classList.contains('active')) {
        if (e.key === 'Escape') {
            modal.classList.remove('active');
            // Restore focus to last focused element
            if (window._lastFocusedElement) {
                window._lastFocusedElement.focus();
                window._lastFocusedElement = null;
            }
        }
        // Trap tab key
        if (e.key === 'Tab') {
            const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (focusables.length === 0) return;
            if (e.shiftKey) {
                if (document.activeElement === first) {
                    last.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === last) {
                    first.focus();
                    e.preventDefault();
                }
            }
        }
    }
});

// Contact Button
document.getElementById('contact-btn').addEventListener('click', () => {
    showSuccessMessage(t('toast.openChat'));
    // In real app, would open chat or contact interface
});

// ===== Utility Functions =====
function showSuccessMessage(message) {
    showToast(message, 'success');
}

function showErrorMessage(message) {
    showToast(message, 'error');
}

function showToast(message, type) {
    // Remove existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;

    const styles = {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '16px 24px',
        borderRadius: '12px',
        color: '#fff',
        fontWeight: '500',
        zIndex: '10000',
        animation: 'slideInRight 0.3s ease',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
        fontFamily: 'Kanit, sans-serif'
    };

    Object.assign(toast.style, styles);

    if (type === 'success') {
        toast.style.background = 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
    } else {
        toast.style.background = 'linear-gradient(135deg, #f857a6 0%, #ff5858 100%)';
    }

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add toast animations to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== Initialize App =====
// Lightweight i18n: translations, helper, and wiring
const translations = {
    th: {
        // simple text keys
        'tab.login': 'เข้าสู่ระบบ',
        'tab.register': 'สมัครสมาชิก',
        'title': 'TeamMatch - ค้นหาทีมงานที่ใช่สำหรับคุณ',
        'metaDescription': 'แพลตฟอร์มจับคู่ทีมงานด้วย AI ที่ช่วยคุณค้นหาเพื่อนร่วมงานที่เหมาะสมที่สุด',
        'login.emailLabel': 'อีเมลหรือเบอร์โทรศัพท์',
        'login.passwordLabel': 'รหัสผ่าน',
        'login.emailPlaceholder': 'กรอกอีเมลหรือเบอร์โทรศัพท์',
        'login.passwordPlaceholder': 'กรอกรหัสผ่าน',
        'btn.email': 'อีเมล',
        'btn.phone': 'เบอร์โทร',
        'btn.sending': 'กำลังส่ง...',
        'btn.sent': 'ส่งรหัสยืนยันแล้ว',
        'btn.send': 'ส่งรหัสยืนยัน',
        'register.fullname': 'ชื่อจริง - นามสกุล',
        'register.fullnamePlaceholder': 'กรอกชื่อจริงและนามสกุล',
        'register.nickname': 'ชื่อเล่นภายในระบบ',
        'register.nicknamePlaceholder': 'กรอกชื่อเล่น',
        'register.email': 'อีเมล',
        'register.emailPlaceholder': 'กรอกอีเมล',
        'register.phone': 'เบอร์โทรศัพท์',
        'register.phonePlaceholder': 'กรอกเบอร์โทรศัพท์',
        'btn.login': 'เข้าสู่ระบบ',
        'btn.signup': 'สมัครสมาชิก',
        'welcome.title': 'ยินดีต้อนรับสู่ TeamMatch',
        'welcome.subtitle': 'เริ่มต้นสร้างทีมงานในฝันของคุณได้เลย',
        'btn.createTeam': ' สร้างทีมใหม่',
        'btn.logout': 'ออกจากระบบ',
        'btn.search': 'ค้นหาทีมงาน',
        'auth.or': 'หรือเข้าสู่ระบบด้วย',
        'label.verification': 'รหัสยืนยัน',
        'label.verificationPlaceholder': 'กรอกรหัสที่ได้รับ',
        'label.setPassword': 'ตั้งรหัสผ่าน',
        'label.passwordPlaceholder': 'กรอกรหัสผ่าน',
        'modal.breakdown': 'รายละเอียดความเข้ากันได้',
        'legend.skills': 'ทักษะ',
        'legend.personality': 'บุคลิกภาพ',
        'legend.collaboration': 'การทำงานร่วมกัน',
        'modal.skills': 'ทักษะ',
        'matches.subtitle': 'เราพบผู้ที่เหมาะสมกับคุณ {total} คน',
        'team.createTitle': 'สร้างทีมของคุณ',
        'team.aboutYou': 'เกี่ยวกับคุณ',
        'team.mySkills': 'ทักษะและความสามารถของคุณ',
        'team.mySkillsPlaceholder': 'เช่น การเขียนโปรแกรม, การออกแบบ, การจัดการโครงการ, ฯลฯ',
        'team.mySkillsHelp': 'อธิบายทักษะและประสบการณ์ของคุณ',
        'team.desired': 'ทีมที่คุณต้องการ',
        'team.desiredSkills': 'ทักษะที่ต้องการในสมาชิกทีม',
        'team.desiredSkillsPlaceholder': 'เช่น การพัฒนา Frontend, UX/UI Design, Data Analysis, ฯลฯ',
        'team.desiredHelp': 'ระบุทักษะที่คุณกำลังมองหา',
        'label.personality': 'บุคลิกภาพที่เหมาะสม',
        'label.role': 'บทบาทที่ต้องการในทีม',
        'matches.title': 'ผลการจับคู่ทีมงาน',
        'tagline': 'ค้นหาทีมงานที่ใช่สำหรับคุณ',
        'filter.all': 'ทั้งหมด',
        'filter.excellent': 'เหมาะสมมาก',
        'filter.good': 'เหมาะสมพอใช้',
        'filter.poor': 'ไม่เหมาะสม',
        'modal.experience': 'ประสบการณ์ทำงาน',
        'modal.compatibility': 'ความเข้ากันได้โดยรวม',
        'btn.contact': 'ติดต่อ',
        'projectLabel': 'โครงการ:',
        'btn.back': 'กลับ',
        'weights.title': 'ปรับน้ำหนักของเกณฑ์จับคู่',
        'weights.technical': 'ทักษะทางเทคนิค',
        'weights.personality': 'บุคลิกภาพ',
        'weights.collaboration': 'การทำงานร่วมกัน',
        'weights.total': 'รวม:',
        'filter.advanced': 'ตัวกรองเพิ่มเติม',
        'filter.skill': 'ทักษะ',
        'filter.experience': 'ประสบการณ์ (ปี)',
        'filter.sortBy': 'เรียงลำดับ',
        'filter.apply': 'ใช้ตัวกรอง',
        'noResults': 'ไม่พบผลลัพธ์',
        // messages
        'toast.loginSuccess': 'เข้าสู่ระบบสำเร็จ!',
        'toast.openEmailLogin': 'กำลังเปิดหน้าเข้าสู่ระบบด้วยอีเมล...',
        'toast.openPhoneLogin': 'กำลังเปิดหน้าเข้าสู่ระบบด้วยเบอร์โทร...',
        'error.enterEmail': 'กรุณากรอกอีเมล',
        'error.enterPhone': 'กรุณากรอกเบอร์โทรศัพท์',
        'toast.emailCodeSent': 'ส่งรหัสยืนยันไปยังอีเมลแล้ว!',
        'toast.phoneCodeSent': 'ส่งรหัสยืนยันไปยัง SMS แล้ว!',
        'toast.registerSuccess': 'สมัครสมาชิกสำเร็จ!',
        'toast.searchingMatches': 'กำลังค้นหาทีมงานที่เหมาะสม...',
        'toast.loggedOut': 'ออกจากระบบสำเร็จ',
        'toast.openChat': 'กำลังเปิดหน้าต่างแชท...',
        // dynamic labels
        'experienceYears': '{n} ปี',
        'experienceLabel': 'ประสบการณ์',
        'compatibility': 'ความเข้ากันได้'
        , 'greetingHtml': 'สวัสดี, {name}'
    },
    en: {
        'tab.login': 'Login',
        'tab.register': 'Register',
        'title': 'TeamMatch - Find the right team for you',
        'metaDescription': 'AI-powered platform to help you find the best teammates for your project',
        'login.emailLabel': 'Email or Phone',
        'login.passwordLabel': 'Password',
        'login.emailPlaceholder': 'Enter email or phone',
        'login.passwordPlaceholder': 'Enter password',
        'btn.email': 'Email',
        'btn.phone': 'Phone',
        'btn.sending': 'Sending...',
        'btn.sent': 'Code sent',
        'btn.send': 'Send code',
        'register.fullname': 'Full name',
        'register.fullnamePlaceholder': 'Enter full name',
        'register.nickname': 'Display name',
        'register.nicknamePlaceholder': 'Enter display name',
        'register.email': 'Email',
        'register.emailPlaceholder': 'Enter email',
        'register.phone': 'Phone number',
        'register.phonePlaceholder': 'Enter phone number',
        'btn.login': 'Login',
        'btn.signup': 'Sign Up',
        'welcome.title': 'Welcome to TeamMatch',
        'welcome.subtitle': 'Start building your dream team',
        'btn.createTeam': ' Create Team',
        'btn.logout': 'Logout',
        'btn.search': 'Search matches',
        'auth.or': 'or sign in with',
        'label.verification': 'Verification code',
        'label.verificationPlaceholder': 'Enter the received code',
        'label.setPassword': 'Set password',
        'label.passwordPlaceholder': 'Enter password',
        'modal.breakdown': 'Compatibility breakdown',
        'legend.skills': 'Skills',
        'legend.personality': 'Personality',
        'legend.collaboration': 'Collaboration',
        'modal.skills': 'Skills',
        'matches.subtitle': 'Found {total} matches',
        'team.createTitle': 'Create your team',
        'team.aboutYou': 'About you',
        'team.mySkills': 'Your skills and abilities',
        'team.mySkillsPlaceholder': 'e.g. Programming, Design, Project Management, etc.',
        'team.mySkillsHelp': 'Describe your skills and experience',
        'team.desired': 'Team you want',
        'team.desiredSkills': 'Desired skills in team members',
        'team.desiredSkillsPlaceholder': 'e.g. Frontend Development, UX/UI Design, Data Analysis, etc.',
        'team.desiredHelp': 'Specify the skills you are looking for',
        'label.personality': 'Personality',
        'label.role': 'Role',
        'matches.title': 'Team Matches',
        'tagline': 'Find the right team for you',
        'filter.all': 'All',
        'filter.excellent': 'Excellent',
        'filter.good': 'Good',
        'filter.poor': 'Poor',
        'modal.experience': 'Work Experience',
        'modal.compatibility': 'Overall Compatibility',
        'btn.contact': 'Contact',
        'projectLabel': 'Project:',
        'btn.back': 'Back',
        'weights.title': 'Adjust matching criteria weights',
        'weights.technical': 'Technical Skills',
        'weights.personality': 'Personality',
        'weights.collaboration': 'Collaboration',
        'weights.total': 'Total:',
        'filter.advanced': 'Advanced Filters',
        'filter.skill': 'Skill',
        'filter.experience': 'Experience (years)',
        'filter.sortBy': 'Sort by',
        'filter.apply': 'Apply Filters',
        'noResults': 'No results found',
        // messages
        'toast.loginSuccess': 'Login successful!',
        'toast.openEmailLogin': 'Opening email login...',
        'toast.openPhoneLogin': 'Opening phone login...',
        'error.enterEmail': 'Please enter an email',
        'error.enterPhone': 'Please enter a phone number',
        'toast.emailCodeSent': 'Verification code sent to email!',
        'toast.phoneCodeSent': 'Verification code sent via SMS!',
        'toast.registerSuccess': 'Sign up successful!',
        'toast.searchingMatches': 'Searching for matches...',
        'toast.loggedOut': 'Logged out',
        'toast.openChat': 'Opening chat window...',
        // dynamic labels
        'experienceYears': '{n} years',
        'experienceLabel': 'Experience',
        'compatibility': 'Compatibility'
        , 'greetingHtml': 'Hello, {name}'
    }
};

function t(key, vars) {
    const lang = appState.language || 'th';
    const dict = translations[lang] || translations.th;
    let str = dict[key] || translations.th[key] || key;
    if (vars && typeof vars === 'object') {
        Object.keys(vars).forEach(k => {
            str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
        });
    }
    return str;
}

// Wire language buttons
const langThBtn = document.getElementById('lang-th');
const langEnBtn = document.getElementById('lang-en');

function applyLanguage(lang) {
    appState.language = lang;
    // document language attribute
    try { document.documentElement.lang = lang === 'en' ? 'en' : 'th'; } catch (e) {}

    // Page title and meta
    try { document.title = t('title'); } catch (e) {}
    try { const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('metaDescription')); } catch (e) {}

    // Simple selector-based replacements for static elements
    const setText = (sel, text) => {
        const el = document.querySelector(sel);
        if (el) el.textContent = text;
    };
    const setPlaceholder = (sel, text) => {
        const el = document.querySelector(sel);
        if (el) el.placeholder = text;
    };

    setText('.tab-btn[data-tab="login"]', t('tab.login'));
    setText('.tab-btn[data-tab="register"]', t('tab.register'));

    setText('label[for="login-email"]', t('login.emailLabel'));
    setText('label[for="login-password"]', t('login.passwordLabel'));
    setPlaceholder('#login-email', t('login.emailPlaceholder'));
    setPlaceholder('#login-password', t('login.passwordPlaceholder'));
    setText('#login-form .btn-primary', t('btn.login'));

    // Social buttons
    const emailBtn = document.getElementById('email-login-btn');
    const phoneBtn = document.getElementById('phone-login-btn');
    if (emailBtn) { const svg = emailBtn.querySelector('svg'); emailBtn.innerHTML = ''; if (svg) emailBtn.appendChild(svg); emailBtn.insertAdjacentText('beforeend', ' ' + t('btn.email')); }
    if (phoneBtn) { const svg = phoneBtn.querySelector('svg'); phoneBtn.innerHTML = ''; if (svg) phoneBtn.appendChild(svg); phoneBtn.insertAdjacentText('beforeend', ' ' + t('btn.phone')); }

    // Register
    setText('label[for="register-fullname"]', t('register.fullname'));
    setPlaceholder('#register-fullname', t('register.fullnamePlaceholder'));
    setText('label[for="register-nickname"]', t('register.nickname'));
    setPlaceholder('#register-nickname', t('register.nicknamePlaceholder'));
    setText('label[for="register-email"]', t('register.email'));
    setPlaceholder('#register-email', t('register.emailPlaceholder'));
    setText('label[for="register-phone"]', t('register.phone'));
    setPlaceholder('#register-phone', t('register.phonePlaceholder'));
    setText('#send-email-code', t('btn.send'));
    setText('#send-phone-code', t('btn.send'));
    const pwLabel = document.querySelector('#password-field label'); if (pwLabel) pwLabel.textContent = t('label.setPassword') || pwLabel.textContent;
    setText('#register-form .btn-primary', t('btn.signup'));

    // Welcome
    setText('#team-creation-page .welcome-section h1', t('welcome.title'));
    setText('#team-creation-page .welcome-section p', t('welcome.subtitle'));
    const createBtn = document.getElementById('create-team-btn'); if (createBtn) { const svg = createBtn.querySelector('svg'); createBtn.innerHTML = ''; if (svg) createBtn.appendChild(svg); createBtn.insertAdjacentText('beforeend', t('btn.createTeam')); }

    // Matches filters
    const setFilter = (filterSel, key) => {
        const btn = document.querySelector(filterSel);
        if (!btn) return;
        const count = btn.querySelector('.count') ? btn.querySelector('.count').textContent : '';
        const statusDot = btn.querySelector('.status-dot');
        if (statusDot) {
            const dotClass = statusDot.className;
            btn.innerHTML = `<span class="${dotClass}"></span> ${t(key)} <span class="count">${count}</span>`;
        } else {
            btn.innerHTML = `${t(key)} <span class="count">${count}</span>`;
        }
    };
    setFilter('.filter-btn[data-filter="all"]', 'filter.all');
    setFilter('.filter-btn[data-filter="excellent"]', 'filter.excellent');
    setFilter('.filter-btn[data-filter="good"]', 'filter.good');
    setFilter('.filter-btn[data-filter="poor"]', 'filter.poor');

    // Translate select options (personality and role)
    const personality_th_opts = [
        'เลือกบุคลิกภาพ',
        'ผู้นำ - มีความเป็นผู้นำ ตัดสินใจเด็ดขาด',
        'สร้างสรรค์ - คิดนอกกรอบ มีไอเดียใหม่ๆ',
        'วิเคราะห์ - คิดเป็นระบบ ละเอียดรอบคอบ',
        'ร่วมมือ - ทำงานเป็นทีม เข้ากับคนง่าย',
        'นวัตกรรม - ชอบทดลอง ไม่กลัวความล้มเหลว',
        'สนับสนุน - ช่วยเหลือ รับฟังความคิดเห็น'
    ];

    const personality_en_opts = [
        'Select personality',
        'Leader - decisive and driven',
        'Creative - thinks outside the box',
        'Analytical - systematic and detail-oriented',
        'Collaborative - team player, easygoing',
        'Innovative - likes to experiment',
        'Supportive - helpful and receptive'
    ];

    const role_th_opts = [
        'เลือกบทบาท',
        'ผู้จัดการโครงการ',
        'นักพัฒนา',
        'นักออกแบบ',
        'นักวิเคราะห์',
        'นักการตลาด',
        'นักวิจัย',
        'ที่ปรึกษา'
    ];

    const role_en_opts = [
        'Select role',
        'Project Manager',
        'Developer',
        'Designer',
        'Analyst',
        'Marketer',
        'Researcher',
        'Consultant'
    ];

    const personalitySelect = document.getElementById('personality');
    const roleSelect = document.getElementById('role');
    if (personalitySelect) {
        const opts = appState.language === 'en' ? personality_en_opts : personality_th_opts;
        personalitySelect.innerHTML = opts.map((o, i) => `<option value="${i === 0 ? '' : ['leader','creative','analytical','collaborative','innovative','supportive'][i-1]}">${o}</option>`).join('');
    }
    if (roleSelect) {
        const opts = appState.language === 'en' ? role_en_opts : role_th_opts;
        roleSelect.innerHTML = opts.map((o, i) => `<option value="${i === 0 ? '' : ['project-manager','developer','designer','analyst','marketer','researcher','consultant'][i-1]}">${o}</option>`).join('');
    }

    // Modal headings
    setText('#match-modal .experience-section h3', t('modal.experience'));
    setText('#match-modal .compatibility-score h3', t('modal.compatibility'));
    setText('#contact-btn', t('btn.contact'));
    // Tagline and user greeting
    setText('.tagline', t('tagline'));
    // Generic data-i18n attributes (text)
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (!key) return;
        const txt = t(key);
        const svg = el.querySelector && el.querySelector('svg');
        if (svg) {
            // preserve svg then add translated text
            el.innerHTML = '';
            el.appendChild(svg);
            el.insertAdjacentText('beforeend', ' ' + txt);
        } else {
            el.textContent = txt;
        }
    });
    // Placeholder attributes
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.placeholder = t(key);
    });
    // Filter buttons might have data-i18n-label (preserve dot/count)
    document.querySelectorAll('[data-i18n-label]').forEach(btn => {
        const key = btn.getAttribute('data-i18n-label');
        if (!key) return;
        const count = btn.querySelector('.count') ? btn.querySelector('.count').textContent : '';
        const statusDot = btn.querySelector('.status-dot');
        if (statusDot) {
            const dotClass = statusDot.className;
            btn.innerHTML = `<span class="${dotClass}"></span> ${t(key)} <span class="count">${count}</span>`;
        } else {
            btn.innerHTML = `${t(key)} <span class="count">${count}</span>`;
        }
    });
    const defaultName = appState.currentUser && appState.currentUser.name ? appState.currentUser.name : (appState.language === 'en' ? 'User' : 'ผู้ใช้');
    const userNameEl = document.getElementById('user-name');
    if (userNameEl) userNameEl.innerHTML = t('greetingHtml').replace('{name}', `<strong>${defaultName}</strong>`);

    // Update subtitle counts wording
    const total = document.querySelector('.filter-btn[data-filter="all"] .count') ? document.querySelector('.filter-btn[data-filter="all"] .count').textContent : '0';
    const exc = document.querySelector('.filter-btn[data-filter="excellent"] .count') ? document.querySelector('.filter-btn[data-filter="excellent"] .count').textContent : '0';
    const gd = document.querySelector('.filter-btn[data-filter="good"] .count') ? document.querySelector('.filter-btn[data-filter="good"] .count').textContent : '0';
    const pr = document.querySelector('.filter-btn[data-filter="poor"] .count') ? document.querySelector('.filter-btn[data-filter="poor"] .count').textContent : '0';
    const subtitle = document.querySelector('.matches-section .subtitle');
    if (subtitle) {
        if (appState.language === 'en') {
            subtitle.textContent = `Found ${total} matches (${exc} Excellent, ${gd} Good, ${pr} Poor)`;
        } else {
            subtitle.textContent = `เราพบผู้ที่เหมาะสมกับคุณ ${total} คน (เหมาะสมมาก ${exc} คน, เหมาะสมพอใช้ ${gd} คน, ไม่เหมาะสม ${pr} คน)`;
        }
    }

    // If matches exist, regenerate them so locale-specific text applies
    if (appState.matches && appState.matches.length) {
        generateMatches();
    }
}

if (langThBtn && langEnBtn) {
    langThBtn.addEventListener('click', () => {
        langThBtn.classList.add('active');
        langEnBtn.classList.remove('active');
        applyLanguage('th');
    });
    langEnBtn.addEventListener('click', () => {
        langEnBtn.classList.add('active');
        langThBtn.classList.remove('active');
        applyLanguage('en');
    });

    // Default language
    applyLanguage(appState.language || 'th');
}

// Helper used by dynamic renderers: returns experience text depending on language
function formatExperienceYears(n) {
    return t('experienceYears', { n });
}

// Update createMatchCard and showMatchDetail to use translation helper
// Patch createMatchCard usage below by replacing literal Thai strings when building markup

console.log('TeamMatch App Initialized ✨');
