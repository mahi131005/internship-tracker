// Storage keys
const STORAGE_KEYS = {
    THEME: 'nptel_theme',
    ACTIVITIES: 'nptel_activities',
    VIBE: 'nptel_vibe',
    CASE_STUDIES: 'nptel_case_studies',
    ATTENDANCE: 'nptel_attendance',
    MILESTONE_SHOWN: 'nptel_milestone_shown'
};

// Case study configuration
const CASE_STUDY_CONFIG = {
    typescript: { name: 'TypeScript', total: 19, prefix: 'TCS' },
    react: { name: 'React', total: 10, prefix: 'RCS' },
    mongodb: { name: 'MongoDB', total: 13, prefix: 'MCS' },
    express: { name: 'Express', total: 10, prefix: 'ECS' }
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeActivities();
    initializeViBe();
    initializeCaseStudies();
    initializeAttendance();
    checkMeetingReminder();
    setupEventListeners();
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    const themeIcon = document.querySelector('.theme-icon');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeIcon.className = 'fas fa-sun theme-icon';
    }
}

function toggleTheme() {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-icon');
    
    body.classList.toggle('dark-mode');
    
    if (body.classList.contains('dark-mode')) {
        themeIcon.className = 'fas fa-sun theme-icon';
        localStorage.setItem(STORAGE_KEYS.THEME, 'dark');
    } else {
        themeIcon.className = 'fas fa-moon theme-icon';
        localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    }
}

// Activities Management
function initializeActivities() {
    const activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) || {};
    
    for (let i = 1; i <= 5; i++) {
        const checkbox = document.getElementById(`activity${i}`);
        if (activities[`activity${i}`]) {
            checkbox.checked = true;
        }
    }
}

function saveActivity(activityId, checked) {
    const activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) || {};
    activities[activityId] = checked;
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

// ViBe Progress Management
function initializeViBe() {
    const vibeProgress = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIBE)) || {};
    const milestoneShown = JSON.parse(localStorage.getItem(STORAGE_KEYS.MILESTONE_SHOWN)) || {};
    
    ['vibe25', 'vibe50', 'vibe75', 'vibe100'].forEach(milestone => {
        const checkbox = document.getElementById(milestone);
        if (vibeProgress[milestone]) {
            checkbox.checked = true;
            
            // Show milestone banner if not shown before
            if (!milestoneShown[milestone]) {
                showMilestoneBanner(milestone);
                milestoneShown[milestone] = true;
                localStorage.setItem(STORAGE_KEYS.MILESTONE_SHOWN, JSON.stringify(milestoneShown));
            }
        }
    });
}

function saveViBe(milestoneId, checked) {
    const vibeProgress = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIBE)) || {};
    vibeProgress[milestoneId] = checked;
    localStorage.setItem(STORAGE_KEYS.VIBE, JSON.stringify(vibeProgress));
    
    if (checked) {
        const milestoneShown = JSON.parse(localStorage.getItem(STORAGE_KEYS.MILESTONE_SHOWN)) || {};
        if (!milestoneShown[milestoneId]) {
            showMilestoneBanner(milestoneId);
            milestoneShown[milestoneId] = true;
            localStorage.setItem(STORAGE_KEYS.MILESTONE_SHOWN, JSON.stringify(milestoneShown));
        }
    }
}

function showMilestoneBanner(milestoneId) {
    const banner = document.getElementById('milestoneBanner');
    const text = document.getElementById('milestoneText');
    
    const messages = {
        'vibe25': 'Congratulations! You\'ve completed 25% of ViBe Platform!',
        'vibe50': 'Amazing! You\'re halfway through ViBe Platform!',
        'vibe75': 'Fantastic! 75% of ViBe Platform completed!',
        'vibe100': 'Incredible! You\'ve completed 100% of ViBe Platform!'
    };
    
    text.textContent = messages[milestoneId];
    banner.style.display = 'flex';
}

// Case Studies Management
function initializeCaseStudies() {
    updateAllDomainProgress();
}

function updateAllDomainProgress() {
    Object.keys(CASE_STUDY_CONFIG).forEach(domain => {
        updateDomainProgress(domain);
    });
}

function updateDomainProgress(domain) {
    const config = CASE_STUDY_CONFIG[domain];
    const caseStudies = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASE_STUDIES)) || {};
    
    let completed = 0;
    for (let i = 1; i <= config.total; i++) {
        const key = `${domain}_${i}`;
        if (caseStudies[key]) {
            completed++;
        }
    }
    
    const percentage = (completed / config.total) * 100;
    
    // Update count
    const countElement = document.getElementById(`${domain}-count`);
    if (countElement) {
        countElement.textContent = `${completed}/${config.total}`;
    }
    
    // Update progress bar
    const progressElement = document.getElementById(`${domain}-progress`);
    if (progressElement) {
        progressElement.style.width = `${percentage}%`;
    }
}

function openCaseStudyModal(domain) {
    const config = CASE_STUDY_CONFIG[domain];
    const modal = document.getElementById('caseStudyModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = `${config.name} Case Studies`;
    
    // Generate checkboxes
    let html = '<div class="case-study-grid">';
    const caseStudies = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASE_STUDIES)) || {};
    
    for (let i = 1; i <= config.total; i++) {
        const id = `${domain}_${i}`;
        const label = `${config.prefix}-${i}`;
        const isChecked = caseStudies[id] ? 'checked' : '';
        const isCompleted = caseStudies[id] ? 'completed' : '';
        
        html += `
            <div class="case-study-item ${isCompleted}">
                <input 
                    type="checkbox" 
                    id="${id}" 
                    class="case-study-checkbox" 
                    ${isChecked}
                    data-domain="${domain}"
                >
                <label for="${id}" class="case-study-label">${label}</label>
            </div>
        `;
    }
    
    html += '</div>';
    modalBody.innerHTML = html;
    
    // Add event listeners to checkboxes
    modalBody.querySelectorAll('.case-study-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                saveCaseStudy(e.target.id, e.target.dataset.domain);
                e.target.parentElement.classList.add('completed');
                // Disable unchecking
                e.target.disabled = false;
                e.target.style.cursor = 'not-allowed';
            }
        });
    });
    
    modal.classList.add('active');
}

function closeCaseStudyModal() {
    const modal = document.getElementById('caseStudyModal');
    modal.classList.remove('active');
}

function saveCaseStudy(caseId, domain) {
    const caseStudies = JSON.parse(localStorage.getItem(STORAGE_KEYS.CASE_STUDIES)) || {};
    caseStudies[caseId] = true;
    localStorage.setItem(STORAGE_KEYS.CASE_STUDIES, JSON.stringify(caseStudies));
    updateDomainProgress(domain);
}

// Attendance Management
function initializeAttendance() {
    const container = document.getElementById('attendanceContainer');
    const attendance = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) || {};
    
    // Get current date
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday
    
    // Format date
    const dateStr = formatDate(today);
    const dayName = getDayName(dayOfWeek);
    
    if (dayOfWeek === 0) {
        // Sunday - show message
        container.innerHTML = `
            <div class="sunday-message">
                <i class="fas fa-smile-beam" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <p>No need to mark attendance today - it's Sunday!</p>
                <p style="font-size: 0.875rem; margin-top: 0.5rem;">Enjoy your day off!</p>
            </div>
        `;
    } else {
        // Weekday - show attendance checkbox
        const isChecked = attendance[dateStr] ? 'checked' : '';
        const isDisabled = attendance[dateStr] ? 'disabled' : '';
        
        container.innerHTML = `
            <div class="attendance-item">
                <input 
                    type="checkbox" 
                    id="attendance_today" 
                    class="attendance-checkbox"
                    ${isChecked}
                    ${isDisabled}
                    data-date="${dateStr}"
                >
                <label for="attendance_today" class="attendance-label">
                    <span class="attendance-date">${dateStr}</span>
                    <span class="attendance-day">${dayName}</span>
                </label>
            </div>
        `;
        
        // Add event listener only if not already checked
        if (!attendance[dateStr]) {
            const checkbox = document.getElementById('attendance_today');
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    saveAttendance(e.target.dataset.date, true);
                    showAttendancePopup();
                    // Disable the checkbox after marking
                    e.target.disabled = true;
                }
            });
        }
    }
}

function showAttendancePopup() {
    const popup = document.getElementById('attendancePopup');
    popup.classList.add('active');
    
    // Auto-hide after 2 seconds
    setTimeout(() => {
        popup.classList.remove('active');
    }, 2000);
}

function saveAttendance(date, checked) {
    const attendance = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) || {};
    attendance[date] = checked;
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
}

function formatDate(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function getDayName(dayIndex) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayIndex];
}

// Meeting Reminder
function checkMeetingReminder() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 2 = Tuesday, 4 = Thursday, 6 = Saturday
    
    // Check if today is Tuesday (2), Thursday (4), or Saturday (6)
    if (dayOfWeek === 2 || dayOfWeek === 4 || dayOfWeek === 6) {
        const banner = document.getElementById('meetingBanner');
        banner.style.display = 'flex';
    }
}

// Event Listeners
function setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Close milestone banner
    document.getElementById('closeMilestone').addEventListener('click', () => {
        document.getElementById('milestoneBanner').style.display = 'none';
    });
    
    // Activity checkboxes
    for (let i = 1; i <= 5; i++) {
        const checkbox = document.getElementById(`activity${i}`);
        checkbox.addEventListener('change', (e) => {
            saveActivity(`activity${i}`, e.target.checked);
        });
    }
    
    // ViBe checkboxes
    ['vibe25', 'vibe50', 'vibe75', 'vibe100'].forEach(milestone => {
        const checkbox = document.getElementById(milestone);
        checkbox.addEventListener('change', (e) => {
            saveViBe(milestone, e.target.checked);
        });
    });
    
    // Domain buttons
    document.querySelectorAll('.domain-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const domain = e.target.closest('.domain-card').dataset.domain;
            openCaseStudyModal(domain);
        });
    });
    
    // Modal close button
    document.querySelector('.modal-close').addEventListener('click', closeCaseStudyModal);
    
    // Close modal on outside click
    document.getElementById('caseStudyModal').addEventListener('click', (e) => {
        if (e.target.id === 'caseStudyModal') {
            closeCaseStudyModal();
        }
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCaseStudyModal();
        }
    });
}