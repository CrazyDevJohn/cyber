// Main Application Script
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on
    if (window.location.pathname.includes('dashboard.html') || 
        window.location.pathname === '/dashboard.html') {
        initDashboard();
    } else {
        initLoginPage();
    }
});

// Initialize Login Page
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const messageDiv = document.getElementById('message');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const teacherId = document.getElementById('teacherId').value.trim();
            const teacherName = document.getElementById('teacherName').value.trim();
            const password = document.getElementById('password').value;

            // Validate inputs
            if (!teacherId || !teacherName || !password) {
                showMessage('Please fill in all fields', 'error');
                return;
            }

            // Attempt login
            const result = authManager.login(teacherId, password, teacherName);

            if (result.success) {
                showMessage(result.message, 'success');

                // Add sample data for demo
                setTimeout(() => {
                    dataManager.addSampleData();
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                showMessage(result.message, 'error');
            }
        });
    }

    // Auto-fill demo credentials for testing
    function fillDemoCredentials(demoNumber) {
        const demos = {
            1: { id: 'T001', name: 'Prof. John Smith', password: 'cyber123' },
            2: { id: 'T002', name: 'Dr. Sarah Johnson', password: 'secure456' }
        };

        const demo = demos[demoNumber];
        if (demo) {
            document.getElementById('teacherId').value = demo.id;
            document.getElementById('teacherName').value = demo.name;
            document.getElementById('password').value = demo.password;
            showMessage(`Demo credentials ${demoNumber} loaded`, 'success');
        }
    }

    // Add demo buttons if they don't exist
    if (!document.getElementById('demoButtons')) {
        const demoContainer = document.createElement('div');
        demoContainer.id = 'demoButtons';
        demoContainer.className = 'demo-buttons';
        demoContainer.innerHTML = `
            <button onclick="fillDemoCredentials(1)" class="demo-btn">
                <i class="fas fa-user"></i> Load Demo 1
            </button>
            <button onclick="fillDemoCredentials(2)" class="demo-btn">
                <i class="fas fa-user"></i> Load Demo 2
            </button>
        `;

        const formSection = document.querySelector('.form-section');
        if (formSection) {
            formSection.appendChild(demoContainer);
        }

        // Add styles for demo buttons
        const style = document.createElement('style');
        style.textContent = `
            .demo-buttons {
                display: flex;
                gap: 10px;
                margin-top: 15px;
                justify-content: center;
            }
            .demo-btn {
                padding: 8px 15px;
                background: #e2e8f0;
                border: none;
                border-radius: 6px;
                color: #4a5568;
                cursor: pointer;
                font-size: 0.9rem;
                display: flex;
                align-items: center;
                gap: 5px;
            }
            .demo-btn:hover {
                background: #cbd5e0;
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize Dashboard
function initDashboard() {
    // Check if user is logged in
    const teacher = authManager.getCurrentTeacher();
    if (!teacher) {
        window.location.href = 'index.html';
        return;
    }

    // Update UI with teacher info
    updateTeacherInfo(teacher);

    // Load dashboard data
    loadDashboardData();

    // Setup event listeners
    setupDashboardListeners();

    // Load initial tab
    loadTab('dashboard');
}

// Update teacher information in UI
function updateTeacherInfo(teacher) {
    // Update welcome text
    const welcomeText = document.getElementById('welcomeText');
    if (welcomeText) {
        welcomeText.textContent = `Welcome, ${teacher.name}!`;
    }

    // Update sidebar info
    const teacherNameDisplay = document.getElementById('teacherNameDisplay');
    const teacherIdDisplay = document.getElementById('teacherIdDisplay');

    if (teacherNameDisplay) teacherNameDisplay.textContent = teacher.name;
    if (teacherIdDisplay) teacherIdDisplay.textContent = `ID: ${teacher.id}`;
}

// Load dashboard data
function loadDashboardData() {
    // Get analytics
    const analytics = dataManager.getAnalytics();
    if (analytics.success) {
        updateStats(analytics.analytics);
    }

    // Load recent lessons
    loadRecentLessons();

    // Load all lessons for lessons tab
    loadAllLessons();

    // Load students
    loadStudents();
}

// Update statistics cards
function updateStats(stats) {
    const totalLessons = document.getElementById('totalLessons');
    const totalStudents = document.getElementById('totalStudents');
    const totalViews = document.getElementById('totalViews');
    const avgRating = document.getElementById('avgRating');

    if (totalLessons) totalLessons.textContent = stats.totalLessons;
    if (totalStudents) totalStudents.textContent = stats.totalStudents;
    if (totalViews) totalViews.textContent = stats.totalViews;
    if (avgRating) avgRating.textContent = stats.avgRating;
}

// Load recent lessons
function loadRecentLessons() {
    const result = dataManager.getTeacherLessons();
    const container = document.getElementById('recentLessons');

    if (!container) return;

    if (result.success && result.lessons.length > 0) {
        const recentLessons = result.lessons.slice(0, 3); // Get 3 most recent

        container.innerHTML = recentLessons.map(lesson => `
            <div class="lesson-item">
                <div class="lesson-header">
                    <div class="lesson-title">${lesson.title}</div>
                    <span class="lesson-category">${getCategoryLabel(lesson.category)}</span>
                </div>
                <p class="lesson-description">${lesson.description}</p>
                <div class="lesson-meta">
                    <span><i class="far fa-calendar"></i> ${formatDate(lesson.createdAt)}</span>
                    <span><i class="far fa-eye"></i> ${lesson.views} views</span>
                    <span><i class="fas fa-star"></i> ${lesson.rating}/5</span>
                </div>
            </div>
        `).join('');
    } else {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>No lessons uploaded yet</p>
                <button class="secondary-btn" style="margin-top: 10px;" data-tab="upload">
                    <i class="fas fa-plus"></i> Create Your First Lesson
                </button>
            </div>
        `;
    }
}

// Load all lessons
function loadAllLessons() {
    const result = dataManager.getTeacherLessons();
    const container = document.getElementById('allLessons');

    if (!container) return;

    if (result.success && result.lessons.length > 0) {
        container.innerHTML = result.lessons.map(lesson => `
            <div class="lesson-item" data-lesson-id="${lesson.id}">
                <div class="lesson-header">
                    <div>
                        <div class="lesson-title">${lesson.title}</div>
                        <span class="lesson-category">${getCategoryLabel(lesson.category)}</span>
                    </div>
                    <div class="lesson-actions">
                        <button class="action-icon edit-lesson" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-icon delete-lesson" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <p class="lesson-description">${lesson.description}</p>
                <div class="lesson-meta">
                    <span><i class="far fa-calendar"></i> Created: ${formatDate(lesson.createdAt)}</span>
                    <span><i class="far fa-eye"></i> ${lesson.views} views</span>
                    <span><i class="fas fa-star"></i> ${lesson.rating}/5 (${lesson.ratingCount} ratings)</span>
                    ${lesson.updatedAt !== lesson.createdAt ? 
                        `<span><i class="fas fa-sync"></i> Updated: ${formatDate(lesson.updatedAt)}</span>` : ''}
                </div>
            </div>
        `).join('');

        // Add event listeners to action buttons
        container.querySelectorAll('.edit-lesson').forEach(btn => {
            btn.addEventListener('click', function() {
                const lessonItem = this.closest('.lesson-item');
                const lessonId = lessonItem.dataset.lessonId;
                editLesson(lessonId);
            });
        });

        container.querySelectorAll('.delete-lesson').forEach(btn => {
            btn.addEventListener('click', function() {
                const lessonItem = this.closest('.lesson-item');
                const lessonId = lessonItem.dataset.lessonId;
                deleteLesson(lessonId);
            });
        });
    } else {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>No lessons uploaded yet</p>
                <button class="primary-btn" style="margin-top: 10px;" data-tab="upload">
                    <i class="fas fa-plus"></i> Create Your First Lesson
                </button>
            </div>
        `;
    }
}

// Load students
function loadStudents() {
    const result = dataManager.getTeacherStudents();
    const container = document.getElementById('studentsList');

    if (!container) return;

    if (result.success && result.students.length > 0) {
        container.innerHTML = result.students.map(student => `
            <div class="student-card">
                <div class="student-avatar">
                    <i class="fas fa-user-graduate"></i>
                </div>
                <div class="student-info">
                    <h4>${student.name}</h4>
                    <p>ID: ${student.id}</p>
                    <p>Email: ${student.email}</p>
                    ${student.phone ? `<p>Phone: ${student.phone}</p>` : ''}
                </div>
                <div class="student-progress">
                    <div class="progress-container">
                        <div class="progress-label">
                            <span>Progress: ${student.progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${student.progress}%"></div>
                        </div>
                    </div>
                </div>
                <div class="student-actions">
                    <button class="secondary-btn small" onclick="messageStudent('${student.id}')">
                        <i class="fas fa-envelope"></i>
                    </button>
                    <button class="secondary-btn small" onclick="viewStudent('${student.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Add progress bar styles if not already added
        if (!document.getElementById('progress-styles')) {
            const style = document.createElement('style');
            style.id = 'progress-styles';
            style.textContent = `
                .progress-container {
                    width: 150px;
                }
                .progress-label {
                    margin-bottom: 5px;
                    font-size: 0.85rem;
                    color: #4a5568;
                }
                .progress-bar {
                    height: 8px;
                    background: #e2e8f0;
                    border-radius: 4px;
                    overflow: hidden;
                }
                .progress-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #667eea, #764ba2);
                    transition: width 0.3s ease;
                }
                .student-actions {
                    display: flex;
                    gap: 5px;
                }
                .secondary-btn.small {
                    padding: 6px 12px;
                    font-size: 0.85rem;
                }
            `;
            document.head.appendChild(style);
        }
    } else {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No students enrolled yet</p>
            </div>
        `;
    }
}

// Setup dashboard event listeners
function setupDashboardListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                authManager.logout();
                window.location.href = 'index.html';
            }
        });
    }

    // Tab navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all links
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

            // Add active class to clicked link
            this.classList.add('active');

            // Load the corresponding tab
            const tab = this.dataset.tab;
            loadTab(tab);
        });
    });

    // Quick action buttons
    const createLessonBtn = document.getElementById('createLessonBtn');
    const viewStudentsBtn = document.getElementById('viewStudentsBtn');
    const analyticsBtn = document.getElementById('analyticsBtn');
    const addLessonBtn = document.getElementById('addLessonBtn');
    const addStudentBtn = document.getElementById('addStudentBtn');

    if (createLessonBtn) {
        createLessonBtn.addEventListener('click', () => loadTab('upload'));
    }

    if (viewStudentsBtn) {
        viewStudentsBtn.addEventListener('click', () => loadTab('students'));
    }

    if (analyticsBtn) {
        analyticsBtn.addEventListener('click', () => loadTab('dashboard'));
    }

    if (addLessonBtn) {
        addLessonBtn.addEventListener('click', () => loadTab('upload'));
    }

    if (addStudentBtn) {
        addStudentBtn.addEventListener('click', showAddStudentModal);
    }

    // Lesson form submission
    const lessonForm = document.getElementById('lessonForm');
    if (lessonForm) {
        lessonForm.addEventListener('submit', handleLessonSubmit);
    }

    // File input
    const fileInput = document.getElementById('attachments');
    if (fileInput) {
        fileInput.addEventListener('change', function() {
            const fileNames = document.getElementById('fileNames');
            if (this.files.length > 0) {
                const names = Array.from(this.files).map(f => f.name).join(', ');
                fileNames.textContent = `${this.files.length} file(s) selected: ${names}`;
            } else {
                fileNames.textContent = 'No files chosen';
            }
        });
    }

    // Preview button
    const previewBtn = document.getElementById('previewBtn');
    if (previewBtn) {
        previewBtn.addEventListener('click', previewLesson);
    }

    // Modal close button
    const modal = document.getElementById('previewModal');
    const closeBtn = document.querySelector('.close');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    // Close modal when clicking outside
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }

    // View all button in recent lessons
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (this.dataset.tab) {
                e.preventDefault();
                loadTab(this.dataset.tab);
            }
        });
    });
}

// Load a specific tab
function loadTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Show selected tab
    const selectedTab = document.getElementById(tabName + 'Tab');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Update URL hash
    window.location.hash = tabName;

    // If loading upload tab, reset the form
    if (tabName === 'upload') {
        resetLessonForm();
    }
}

// Handle lesson form submission
function handleLessonSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('lessonTitle').value.trim();
    const category = document.getElementById('lessonCategory').value;
    const description = document.getElementById('lessonDescription').value.trim();
    const content = document.getElementById('lessonContent').value.trim();
    const videoUrl = document.getElementById('videoUrl').value.trim();

    // Validate required fields
    if (!title || !category || !description || !content) {
        alert('Please fill in all required fields');
        return;
    }

    // Prepare lesson data
    const lessonData = {
        title,
        category,
        description,
        content,
        videoUrl: videoUrl || null
    };

    // Submit lesson
    const result = dataManager.addLesson(lessonData);

    if (result.success) {
        alert('Lesson uploaded successfully!');
        resetLessonForm();

        // Reload lessons
        loadRecentLessons();
        loadAllLessons();

        // Switch to lessons tab
        loadTab('lessons');
    } else {
        alert('Error uploading lesson: ' + result.error);
    }
}

// Reset lesson form
function resetLessonForm() {
    const form = document.getElementById('lessonForm');
    if (form) {
        form.reset();
        document.getElementById('fileNames').textContent = 'No files chosen';
    }
}

// Preview lesson
function previewLesson() {
    const title = document.getElementById('lessonTitle').value.trim() || 'Lesson Preview';
    const category = document.getElementById('lessonCategory').value || 'general';
    const description = document.getElementById('lessonDescription').value.trim() || 'No description provided';
    const content = document.getElementById('lessonContent').value.trim() || 'No content provided';
    const videoUrl = document.getElementById('videoUrl').value.trim();

    const previewContent = document.getElementById('previewContent');
    const modal = document.getElementById('previewModal');

    if (!previewContent || !modal) return;

    let previewHTML = `
        <div class="preview-lesson">
            <h2>${title}</h2>
            <div class="preview-meta">
                <span class="category-badge">${getCategoryLabel(category)}</span>
            </div>
            <div class="preview-section">
                <h3>Description</h3>
                <p>${description}</p>
            </div>
    `;

    if (videoUrl) {
        const videoId = extractYouTubeId(videoUrl);
        if (videoId) {
            previewHTML += `
                <div class="preview-section">
                    <h3>Video</h3>
                    <div class="video-preview">
                        <iframe width="100%" height="315" 
                                src="https://www.youtube.com/embed/${videoId}" 
                                frameborder="0" 
                                allowfullscreen>
                        </iframe>
                    </div>
                </div>
            `;
        }
    }

    previewHTML += `
            <div class="preview-section">
                <h3>Content</h3>
                <div class="content-preview">
                    ${content.replace(/\n/g, '<br>')}
                </div>
            </div>
        </div>
    `;

    previewContent.innerHTML = previewHTML;
    modal.classList.add('active');
}

// Extract YouTube video ID
function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// Edit lesson
function editLesson(lessonId) {
    const result = dataManager.getLesson(lessonId);

    if (result.success) {
        const lesson = result.lesson;

        // Fill form with lesson data
        document.getElementById('lessonTitle').value = lesson.title;
        document.getElementById('lessonCategory').value = lesson.category;
        document.getElementById('lessonDescription').value = lesson.description;
        document.getElementById('lessonContent').value = lesson.content;
        document.getElementById('videoUrl').value = lesson.videoUrl || '';

        // Change form to update mode
        const form = document.getElementById('lessonForm');
        const submitBtn = form.querySelector('button[type="submit"]');

        form.dataset.editId = lessonId;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Lesson';
        submitBtn.onclick = function(e) {
            e.preventDefault();
            updateLesson(lessonId);
        };

        // Switch to upload tab
        loadTab('upload');
    }
}

// Update lesson
function updateLesson(lessonId) {
    const title = document.getElementById('lessonTitle').value.trim();
    const category = document.getElementById('lessonCategory').value;
    const description = document.getElementById('lessonDescription').value.trim();
    const content = document.getElementById('lessonContent').value.trim();
    const videoUrl = document.getElementById('videoUrl').value.trim();

    if (!title || !category || !description || !content) {
        alert('Please fill in all required fields');
        return;
    }

    const updateData = {
        title,
        category,
        description,
        content,
        videoUrl: videoUrl || null
    };

    const result = dataManager.updateLesson(lessonId, updateData);

    if (result.success) {
        alert('Lesson updated successfully!');
        resetLessonForm();
        loadRecentLessons();
        loadAllLessons();
        loadTab('lessons');
    } else {
        alert('Error updating lesson: ' + result.error);
    }
}

// Delete lesson
function deleteLesson(lessonId) {
    if (confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
        const result = dataManager.deleteLesson(lessonId);

        if (result.success) {
            alert('Lesson deleted successfully!');
            loadRecentLessons();
            loadAllLessons();
        } else {
            alert('Error deleting lesson: ' + result.error);
        }
    }
}

// Show add student modal
function showAddStudentModal() {
    const modalHTML = `
        <div class="modal active" id="addStudentModal">
            <div class="modal-content">
                <span class="close" onclick="closeModal('addStudentModal')">&times;</span>
                <h3>Add New Student</h3>
                <form id="addStudentForm">
                    <div class="form-group">
                        <label for="studentName">Full Name *</label>
                        <input type="text" id="studentName" required>
                    </div>
                    <div class="form-group">
                        <label for="studentEmail">Email Address *</label>
                        <input type="email" id="studentEmail" required>
                    </div>
                    <div class="form-group">
                        <label for="studentPhone">Phone Number (Optional)</label>
                        <input type="tel" id="studentPhone">
                    </div>
                    <div class="form-actions">
                        <button type="button" class="secondary-btn" onclick="closeModal('addStudentModal')">
                            Cancel
                        </button>
                        <button type="submit" class="primary-btn">
                            <i class="fas fa-user-plus"></i> Add Student
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Remove existing modal if any
    const existingModal = document.getElementById('addStudentModal');
    if (existingModal) {
        existingModal.remove();
    }

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add form submission handler
    const form = document.getElementById('addStudentForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewStudent();
    });

    // Close modal when clicking outside
    const modal = document.getElementById('addStudentModal');
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal('addStudentModal');
        }
    });
}

// Add new student
function addNewStudent() {
    const name = document.getElementById('studentName').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    const phone = document.getElementById('studentPhone').value.trim();

    if (!name || !email) {
        alert('Please fill in all required fields');
        return;
    }

    const studentData = {
        name,
        email,
        phone
    };

    const result = dataManager.addStudent(studentData);

    if (result.success) {
        alert('Student added successfully!');
        closeModal('addStudentModal');
        loadStudents();
    } else {
        alert('Error adding student: ' + result.error);
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.remove();
    }
}

// Message student (placeholder)
function messageStudent(studentId) {
    alert(`Message feature for student ${studentId} would be implemented here.`);
}

// View student (placeholder)
function viewStudent(studentId) {
    alert(`View details for student ${studentId} would be implemented here.`);
}

// Utility Functions

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';

        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    } else {
        alert(text);
    }
}

function getCategoryLabel(category) {
    const categories = {
        'network': 'Network Security',
        'ethical': 'Ethical Hacking',
        'cryptography': 'Cryptography',
        'malware': 'Malware Analysis',
        'forensics': 'Digital Forensics',
        'web': 'Web Security',
        'mobile': 'Mobile Security',
        'basics': 'Cybersecurity Basics'
    };

    return categories[category] || category;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Make functions available globally
window.fillDemoCredentials = fillDemoCredentials;
window.messageStudent = messageStudent;
window.viewStudent = viewStudent;
window.closeModal = closeModal;