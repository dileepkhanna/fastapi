// API Base URL
const API_BASE = '/api';

// Store user data - will be initialized from template
let currentUser = null;

// Initialize user data from template
function initializeUserData() {
    const userData = document.getElementById('user-data');
    if (userData) {
        const userText = userData.textContent.trim();
        currentUser = userText !== 'null' ? JSON.parse(userText) : null;
    }
}

// Validation functions
function validateForm() {
    const name = document.getElementById('reg-name').value.trim();
    const mobile = document.getElementById('reg-mobile').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const age = document.getElementById('reg-age').value;
    const gender = document.getElementById('reg-gender').value;
    const program = document.getElementById('reg-program').value.trim();
    const campus = document.getElementById('reg-campus').value.trim();
    
    let isValid = true;
    
    // Clear previous errors
    document.querySelectorAll('.error-message').forEach(msg => msg.style.display = 'none');
    document.querySelectorAll('.input-group input, .input-group select').forEach(input => {
        input.classList.remove('border-red-500');
    });
    
    // Validate name
    if (!name) {
        showError('reg-name', 'Name is required');
        isValid = false;
    }
    
    // Validate mobile
    if (!mobile || !/^\d{10}$/.test(mobile)) {
        showError('reg-mobile', 'Enter a valid 10-digit mobile number');
        isValid = false;
    }
    
    // Validate email
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('reg-email', 'Enter a valid email address');
        isValid = false;
    }
    
    // Validate age
    if (!age || age < 1 || age > 120) {
        showError('reg-age', 'Age must be between 1 and 120');
        isValid = false;
    }
    
    // Validate gender
    if (!gender) {
        showError('reg-gender', 'Please select a gender');
        isValid = false;
    }
    
    // Validate program
    if (!program) {
        showError('reg-program', 'Program is required');
        isValid = false;
    }
    
    // Validate campus
    if (!campus) {
        showError('reg-campus', 'Campus is required');
        isValid = false;
    }
    
    return isValid;
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorMsg = field.parentElement.querySelector('.error-message');
    field.classList.add('border-red-500');
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
}

async function validateAndPreview() {
    if (!validateForm()) return;
    
    const formData = {
        name: document.getElementById('reg-name').value.trim(),
        mobile: document.getElementById('reg-mobile').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        age: parseInt(document.getElementById('reg-age').value),
        gender: document.getElementById('reg-gender').value,
        program: document.getElementById('reg-program').value.trim(),
        campus: document.getElementById('reg-campus').value.trim()
    };
    
    try {
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            const user = await response.json();
            currentUser = user;
            showDashboard();
        } else {
            const error = await response.json();
            alert('Registration failed: ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Registration failed. Please try again.');
    }
}

function showDashboard() {
    document.getElementById('registration-page').classList.add('hidden');
    document.getElementById('dashboard-page').classList.remove('hidden');
    
    if (currentUser) {
        updateDashboardData();
    }
}

function updateDashboardData() {
    document.getElementById('welcome-msg').textContent = `Welcome, ${currentUser.name}`;
    document.getElementById('view-name').textContent = currentUser.name;
    document.getElementById('view-mobile').textContent = currentUser.mobile;
    document.getElementById('view-email').textContent = currentUser.email;
    document.getElementById('view-gender-age').textContent = `${currentUser.gender}, ${currentUser.age} years`;
    document.getElementById('view-program').textContent = currentUser.program;
    document.getElementById('view-campus').textContent = currentUser.campus;
    
    // Update edit form
    document.getElementById('edit-name').value = currentUser.name;
    document.getElementById('edit-mobile').value = currentUser.mobile;
    document.getElementById('edit-email').value = currentUser.email;
    document.getElementById('edit-program').value = currentUser.program;
}

function toggleEdit() {
    const viewMode = document.getElementById('view-mode');
    const editMode = document.getElementById('edit-mode');
    const editBtn = document.getElementById('edit-btn');
    
    if (editMode.classList.contains('hidden')) {
        viewMode.classList.add('hidden');
        editMode.classList.remove('hidden');
        editBtn.textContent = 'Cancel Edit';
    } else {
        viewMode.classList.remove('hidden');
        editMode.classList.add('hidden');
        editBtn.textContent = 'Edit Profile';
    }
}

async function saveEdits() {
    const updatedData = {
        name: document.getElementById('edit-name').value.trim(),
        mobile: document.getElementById('edit-mobile').value.trim(),
        email: document.getElementById('edit-email').value.trim(),
        program: document.getElementById('edit-program').value.trim()
    };
    
    try {
        const response = await fetch(`${API_BASE}/users/${currentUser.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedData)
        });
        
        if (response.ok) {
            const updatedUser = await response.json();
            currentUser = updatedUser;
            updateDashboardData();
            toggleEdit();
            alert('Profile updated successfully!');
        } else {
            const error = await response.json();
            alert('Update failed: ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Update failed. Please try again.');
    }
}

function resetForm() {
    document.getElementById('registration-form').reset();
    document.querySelectorAll('.error-message').forEach(msg => msg.style.display = 'none');
    document.querySelectorAll('.input-group input, .input-group select').forEach(input => {
        input.classList.remove('border-red-500');
    });
}

function logout() {
    currentUser = null;
    document.getElementById('dashboard-page').classList.add('hidden');
    document.getElementById('registration-page').classList.remove('hidden');
    resetForm();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeUserData();
    
    // Initialize dashboard if user exists
    if (currentUser) {
        showDashboard();
    }
});