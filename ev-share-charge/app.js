// ROUTING & NAVIGATION
function navigateTo(viewId) {
    const views = document.querySelectorAll('.page-view');
    views.forEach(view => view.classList.remove('active'));

    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
        targetView.classList.add('active');
        window.scrollTo(0, 0);
    }
}

// ROLE SELECTION IN LOGIN
function setLoginRole(role) {
    const roleInput = document.getElementById('login-role');
    if (roleInput) roleInput.value = role;

    const tabs = document.querySelectorAll('#view-login .role-tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    const activeTab = document.getElementById(`login-tab-${role}`);
    if (activeTab) activeTab.classList.add('active');
}

// ROLE SELECTION IN REGISTRATION
function setRegisterRole(role) {
    const roleInput = document.getElementById('register-role');
    if (roleInput) roleInput.value = role;

    const tabs = document.querySelectorAll('#view-register .role-tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    const activeTab = document.getElementById(`tab-${role}`);
    if (activeTab) activeTab.classList.add('active');
}

// FORM HANDLERS
function handleRegister(event) {
    event.preventDefault();

    const nameInput = document.getElementById('register-name');
    const emailInput = document.getElementById('register-email');
    const roleInput = document.getElementById('register-role');

    if (!nameInput || !emailInput || !roleInput) return;

    const name = nameInput.value;
    const email = emailInput.value;
    const role = roleInput.value;

    const user = { name, email, role };

    localStorage.setItem('currentUser', JSON.stringify(user));
    alert(`Account created successfully as ${user.name} (${user.role.toUpperCase()})!`);
    updateDashboardHeaders(user);
    navigateTo(role);
}

function handleLogin(event) {
    event.preventDefault();

    const emailInput = document.getElementById('login-email');
    const roleInput = document.getElementById('login-role');

    if (!emailInput) return;

    const email = emailInput.value;
    let selectedRole = roleInput ? roleInput.value : 'customer';

    if (email.toLowerCase().includes('host')) selectedRole = 'host';
    if (email.toLowerCase().includes('admin')) selectedRole = 'admin';

    const user = {
        name: email.split('@')[0].toUpperCase(),
        email: email,
    role: selectedRole
    };

    localStorage.setItem('currentUser', JSON.stringify(user));
    alert(`Logged in successfully as ${user.name} (${user.role.toUpperCase()})`);
    updateDashboardHeaders(user);
    navigateTo(selectedRole);
}

function handleSocialLogin(provider) {
    const user = {
        name: "Social User",
        email: "social.user@example.com",
        role: "customer"
    };
    localStorage.setItem('currentUser', JSON.stringify(user));
    alert(`Signed in with ${provider}!`);
    updateDashboardHeaders(user);
    navigateTo('customer');
}

// SESSION & SHELL MANAGEMENT
function checkActiveUserSession() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        updateDashboardHeaders(user);
    }
}

function updateDashboardHeaders(user) {
    const custHeader = document.getElementById('customer-greeting');
    const hostHeader = document.getElementById('host-greeting');
    const adminHeader = document.getElementById('admin-greeting');

    if (custHeader) custHeader.innerText = `Hello, ${user.name}`;
    if (hostHeader) hostHeader.innerText = `Hello, ${user.name}`;
    if (adminHeader) adminHeader.innerText = `Admin Console (${user.name})`;
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    alert('Logged out successfully.');
    navigateTo('landing');
}

// AI CHATBOT INTERACTIVE LOGIC
function toggleAiChat() {
    const chatBox = document.getElementById('ai-chat-box');
    if (chatBox) chatBox.classList.toggle('open');
}

function sendAiPrompt(optionText) {
    const chatMessages = document.getElementById('ai-chat-messages');
    if (!chatMessages) return;

    const userMsg = document.createElement('div');
    userMsg.className = 'chat-bubble user';
    userMsg.innerText = optionText;
    chatMessages.appendChild(userMsg);

    setTimeout(() => {
        const aiMsg = document.createElement('div');
        aiMsg.className = 'chat-bubble ai';

        if (optionText.includes('1. Find Charger')) {
            aiMsg.innerText = "Found 3 stations nearby: 'Green Energy Hub' (0.8km away).";
        } else if (optionText.includes('2. Cheapest Charger')) {
            aiMsg.innerText = "Cheapest available charger: 'Metro EV Station' at ₹12/kWh.";
        } else if (optionText.includes('3. Fastest Charger')) {
            aiMsg.innerText = "Fastest Charger: 'FastGrid Hub' (50 kW CCS2) located 2.4 km away.";
        } else if (optionText.includes('4. Estimate Cost')) {
            aiMsg.innerText = "For a standard 30 kWh top-up: Estimated Cost is ~₹360 at ₹12/kWh.";
        } else if (optionText.includes('5. Create Complaint')) {
            aiMsg.innerText = "Ticket created! Support Team ticket #EV-9021 initialized.";
        }

        chatMessages.appendChild(aiMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 400);
}

document.addEventListener('DOMContentLoaded', checkActiveUserSession);