// Use current hostname for API calls (works for both localhost and network access)
const API_URL = `http://${window.location.hostname}:3000`;

const userForm = document.getElementById('userForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageDiv = document.getElementById('message');
const usersList = document.getElementById('usersList');
const refreshBtn = document.getElementById('refreshBtn');

function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = type;
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = '';
    }, 3000);
}

async function addUser(e) {
    e.preventDefault();
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    
    try {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });
        
        if (response.ok) {
            showMessage('User added successfully!', 'success');
            nameInput.value = '';
            emailInput.value = '';
            loadUsers();
        } else {
            showMessage('Failed to add user', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const users = await response.json();
        
        if (users.length === 0) {
            usersList.innerHTML = '<p>No users found</p>';
            return;
        }
        
        usersList.innerHTML = users.map(user => `
            <div class="user-card">
                <strong>Name:</strong> ${user.name}<br>
                <strong>Email:</strong> ${user.email}
            </div>
        `).join('');
    } catch (error) {
        usersList.innerHTML = '<p>Error loading users</p>';
    }
}

userForm.addEventListener('submit', addUser);
refreshBtn.addEventListener('click', loadUsers);

loadUsers();
