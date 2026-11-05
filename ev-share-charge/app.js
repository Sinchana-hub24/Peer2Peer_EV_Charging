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

// ==========================================
// MEMBER 2: CUSTOMER DASHBOARD CONTROLLER
// ==========================================

const mockStations = [
    { id: 1, name: "⚡ Green Energy Hub", price: 15, power: "Fast (22 kW)", distance: "0.8 km", rating: "4.9" },
    { id: 2, name: "🔋 Metro EV FastGrid", price: 12, power: "Fast (50 kW)", distance: "1.5 km", rating: "4.7" },
    { id: 3, name: "🌱 EcoPark Private Port", price: 10, power: "Slow (7 kW)", distance: "2.4 km", rating: "4.8" }
];

let customerBookings = [
    { id: "BK-101", station: "⚡ Green Energy Hub", slot: "Today, 4:00 PM", status: "Active" }
];

let activeSelectedStation = null;

function switchCustomerTab(tabName) {
    const tabs = document.querySelectorAll('.cust-tab-btn');
    tabs.forEach(btn => {
        btn.style.color = 'var(--text-muted)';
        btn.style.borderBottomColor = 'transparent';
    });

    const contents = document.querySelectorAll('.cust-tab-content');
    contents.forEach(c => c.style.display = 'none');

    const targetContent = document.getElementById(`cust-content-${tabName}`);
    if (targetContent) targetContent.style.display = 'block';

    event.currentTarget.style.color = 'var(--primary)';
    event.currentTarget.style.borderBottomColor = 'var(--primary)';

    if (tabName === 'chargers') renderStationsList(mockStations);
    if (tabName === 'bookings') renderCustomerBookings();
}

function renderStationsList(stations) {
    const container = document.getElementById('stations-grid-list');
    if (!container) return;

    container.innerHTML = stations.map(st => `
        <div style="background: #0B0F17; border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem;">
            <h4 style="color: var(--text-dark); margin-bottom: 0.3rem;">${st.name}</h4>
            <p style="font-size: 0.85rem; color: var(--text-muted);">${st.power} • ${st.distance}</p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
                <span style="font-weight: 700; color: var(--primary);">₹${st.price}/kWh</span>
                <button class="btn btn-primary" type="button" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openBookingModal(${st.id})">Book Now</button>
            </div>
        </div>
    `).join('');
}

function filterStations() {
    const type = document.getElementById('filter-type').value;
    const maxPrice = parseFloat(document.getElementById('filter-price').value) || 999;

    const filtered = mockStations.filter(st => {
        const matchesType = type === 'all' || st.power.includes(type);
        const matchesPrice = st.price <= maxPrice;
        return matchesType && matchesPrice;
    });

    renderStationsList(filtered);
}

function openBookingModal(stationId) {
    activeSelectedStation = mockStations.find(s => s.id === stationId);
    if (!activeSelectedStation) return;

    document.getElementById('modal-station-title').innerText = activeSelectedStation.name;
    document.getElementById('modal-station-details').innerText = `Rate: ₹${activeSelectedStation.price}/kWh | Distance: ${activeSelectedStation.distance} | Power: ${activeSelectedStation.power}`;
    document.getElementById('booking-modal').style.display = 'flex';
}

function closeBookingModal() {
    document.getElementById('booking-modal').style.display = 'none';
}

function confirmStationBooking() {
    if (!activeSelectedStation) return;

    customerBookings.push({
        id: `BK-${Math.floor(100 + Math.random() * 900)}`,
        station: activeSelectedStation.name,
        slot: "Tomorrow, 10:00 AM",
        status: "Confirmed"
    });

    alert(`Successfully booked slot at ${activeSelectedStation.name}!`);
    closeBookingModal();
    switchCustomerTab('bookings');
}

function renderCustomerBookings() {
    const container = document.getElementById('customer-bookings-list');
    if (!container) return;

    container.innerHTML = customerBookings.map(b => `
        <div style="background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 1rem; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4 style="color: var(--text-dark);">${b.station}</h4>
                <p style="font-size: 0.85rem; color: var(--text-muted);">Slot: ${b.slot}</p>
            </div>
            <div>
                <span style="background: rgba(168, 85, 247, 0.15); color: var(--primary); padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${b.status}</span>
                <button class="btn btn-outline" type="button" style="margin-left: 1rem; padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Booking rescheduled!')">Reschedule</button>
            </div>
        </div>
    `).join('');
}

function topupWallet() {
    const amt = document.getElementById('topup-amount').value;
    alert(`Successfully added ₹${amt} to your charging wallet!`);
}

function saveCustomerProfile(e) {
    e.preventDefault();
    alert('Vehicle & Profile information saved successfully!');
}