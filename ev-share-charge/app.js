// STATE MANAGEMENT & AUTH SERVICE
let pendingUser = null;
let otpTimerInterval = null;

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

// ROLE SELECTION IN REGISTRATION
function setRegisterRole(role) {
    document.getElementById('register-role').value = role;

    const tabs = document.querySelectorAll('.role-tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    document.getElementById(`tab-${role}`).classList.add('active');
}

// FORM HANDLERS
function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;

    pendingUser = { name, email, password, role };

    document.getElementById('verify-email-display').innerText = email;
    navigateTo('verify');
    startOtpTimer();
}

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('login-email').value;

    // Default demo user fallback based on email pattern or customer default
    let role = 'customer';
    if (email.includes('host')) role = 'host';
    if (email.includes('admin')) role = 'admin';

    const user = {
        name: email.split('@')[0].toUpperCase(),
        email: email,
        role: role
    };

    localStorage.setItem('currentUser', JSON.stringify(user));
    alert(`Logged in successfully as ${user.name} (${user.role.toUpperCase()})`);
    navigateTo(role);
}

function handleSocialLogin(provider) {
    const user = {
        name: "Social User",
        email: "social.user@example.com",
        role: "customer"
    };
    localStorage.setItem('currentUser', JSON.stringify(user));
    alert(`Signed in with ${provider}!`);
    navigateTo('customer');
}

// OTP VERIFICATION LOGIC
function moveOtpFocus(currentInput, index) {
    if (currentInput.value.length === 1 && index < 6) {
        const inputs = document.querySelectorAll('.otp-input');
        inputs[index].focus();
    }
}

function startOtpTimer() {
    let timeLeft = 30;
    const timerDisplay = document.getElementById('otp-timer');
    const resendBtn = document.getElementById('resend-btn');
    resendBtn.disabled = true;

    clearInterval(otpTimerInterval);
    otpTimerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(otpTimerInterval);
            resendBtn.disabled = false;
        }
    }, 1000);
}

function resendOTP() {
    alert('A new 6-digit OTP has been sent to your email.');
    startOtpTimer();
}

function handleVerifyOTP(event) {
    event.preventDefault();

    const inputs = document.querySelectorAll('.otp-input');
    let otp = '';
    inputs.forEach(input => otp += input.value);

    if (otp.length < 6) {
        alert('Please enter a valid 6-digit OTP code.');
        return;
    }

    // Save active session
    if (pendingUser) {
        localStorage.setItem('currentUser', JSON.stringify(pendingUser));
        const role = pendingUser.role;
        pendingUser = null;
        alert('Email verified successfully!');
        navigateTo(role);
    } else {
        navigateTo('landing');
    }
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
    chatBox.classList.toggle('open');
}

function sendAiPrompt(optionText) {
    const chatMessages = document.getElementById('ai-chat-messages');

    // Render User Selection
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-bubble user';
    userMsg.innerText = optionText;
    chatMessages.appendChild(userMsg);

    // Generate Automated AI Answer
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

// Initial Session Check on Load
document.addEventListener('DOMContentLoaded', checkActiveUserSession);