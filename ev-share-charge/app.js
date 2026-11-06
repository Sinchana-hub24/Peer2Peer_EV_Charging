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

function clickCustomerSidebar(tabName, element) {
    const links = document.querySelectorAll('.cust-side-link');
    links.forEach(link => link.classList.remove('active'));
    if (element) {
        element.classList.add('active');
    }

    const contents = document.querySelectorAll('.cust-tab-content');
    contents.forEach(c => c.style.display = 'none');

    const targetContent = document.getElementById(`cust-content-${tabName}`);
    if (targetContent) {
        targetContent.style.display = 'block';
    }

    if (tabName === 'chargers') renderStationsList(mockStations);
    if (tabName === 'bookings') renderCustomerBookings();
}

function renderStationsList(stations) {
    const container = document.getElementById('stations-grid-list');
    if (!container) return;

    container.innerHTML = stations.map(st => {
        const parts = st.name.split(' ');
        const emoji = parts[0];
        const nameText = parts.slice(1).join(' ');

        return `
            <div style="background: var(--card-bg, #8089D2); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem;">
                <h4 style="color: var(--text-dark); margin-bottom: 0.3rem; display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 1.5rem;">${emoji}</span> ${nameText}
                </h4>
                <p style="font-size: 0.85rem; color: var(--text-muted);">${st.power} • ${st.distance}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
                    <span style="font-weight: 700; color: var(--primary);">₹${st.price}/kWh</span>
                    <button class="btn btn-primary" type="button" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openBookingModal(${st.id})">Book Now</button>
                </div>
            </div>
        `;
    }).join('');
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
    clickCustomerSidebar('bookings', document.querySelectorAll('.cust-side-link')[2]);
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
// ==========================================
// MEMBER 3: HOST DASHBOARD CONTROLLER
// ==========================================

let hostStations = [
    { id: 101, name: "⚡ Green Hub Charger 1", address: "Indiranagar, Bengaluru", price: 15, power: "Fast (22 kW)", status: "Active" },
    { id: 102, name: "🔋 Metro FastGrid Port", address: "MG Road, Bengaluru", price: 12, power: "Fast (50 kW)", status: "Active" },
    { id: 103, name: "🌱 Residential 7kW Charger", address: "Koramangala, Bengaluru", price: 10, power: "Slow (7 kW)", status: "Offline" }
];

let hostRequests = [
    { id: "REQ-501", user: "Rahul Sharma", vehicle: "Tata Nexon EV", station: "⚡ Green Hub Charger 1", slot: "Today, 5:30 PM", status: "Pending" },
    { id: "REQ-502", user: "Priya Nair", vehicle: "MG ZS EV", station: "🔋 Metro FastGrid Port", slot: "Tomorrow, 11:00 AM", status: "Pending" }
];

let hostStats = {
    revenue: 6000,
    bookings: 21
};

// TAB SWITCHING LOGIC FOR HOST DASHBOARD
function clickHostSidebar(tabName, element) {
    const links = document.querySelectorAll('.host-side-link');
    links.forEach(link => link.classList.remove('active'));
    if (element) element.classList.add('active');

    const contents = document.querySelectorAll('.host-tab-content');
    contents.forEach(c => c.style.display = 'none');

    const targetContent = document.getElementById(`host-content-${tabName}`);
    if (targetContent) targetContent.style.display = 'block';

    if (tabName === 'stations') renderHostStations();
    if (tabName === 'requests') renderHostRequests();
}

// RENDER HOST STATIONS LIST
function renderHostStations() {
    const container = document.getElementById('host-stations-list');
    if (!container) return;

    container.innerHTML = hostStations.map(st => `
        <div style="background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4 style="color: var(--text-dark); margin-bottom: 0.2rem;">${st.name}</h4>
                <p style="font-size: 0.85rem; color: var(--text-muted);">${st.address} • ${st.power}</p>
                <span style="font-weight: 700; color: var(--primary); font-size: 0.9rem;">₹${st.price}/kWh</span>
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                <span style="background: ${st.status === 'Active' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)'}; color: ${st.status === 'Active' ? '#4ADE80' : '#EF4444'}; padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">${st.status}</span>
                <button class="btn btn-outline" type="button" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="toggleStationStatus(${st.id})">Toggle Status</button>
                <button class="btn btn-outline" type="button" style="padding: 0.3rem 0.6rem; font-size: 0.75rem; color: #EF4444; border-color: #EF4444;" onclick="deleteHostStation(${st.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// ADD NEW STATION FORM HANDLER
function handleHostAddStation(e) {
    e.preventDefault();

    const name = document.getElementById('host-station-name').value;
    const address = document.getElementById('host-station-address').value;
    const price = parseFloat(document.getElementById('host-station-price').value);
    const power = document.getElementById('host-station-power').value;

    const newStation = {
        id: Date.now(),
        name: name,
        address: address,
        price: price,
        power: power,
        status: "Active"
    };

    hostStations.push(newStation);
    alert(`Station "${name}" successfully listed!`);

    // Reset Form
    e.target.reset();

    // Update UI & Stats
    renderHostStations();
    const statStationsEl = document.getElementById('host-stat-stations');
    if (statStationsEl) statStationsEl.innerText = hostStations.length;
}

function toggleStationStatus(stationId) {
    const st = hostStations.find(s => s.id === stationId);
    if (st) {
        st.status = st.status === 'Active' ? 'Offline' : 'Active';
        renderHostStations();
    }
}

function deleteHostStation(stationId) {
    if (confirm("Are you sure you want to remove this station from listing?")) {
        hostStations = hostStations.filter(s => s.id !== stationId);
        renderHostStations();
        const statStationsEl = document.getElementById('host-stat-stations');
        if (statStationsEl) statStationsEl.innerText = hostStations.length;
    }
}

// RENDER INCOMING BOOKING REQUESTS
function renderHostRequests() {
    const container = document.getElementById('host-requests-list');
    if (!container) return;

    if (hostRequests.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted);">No pending requests at the moment.</p>`;
        return;
    }

    container.innerHTML = hostRequests.map(req => `
        <div style="background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4 style="color: var(--text-dark);">${req.user} (${req.vehicle})</h4>
                <p style="font-size: 0.85rem; color: var(--text-muted);">Requested: ${req.station} • ${req.slot}</p>
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                ${req.status === 'Pending' ? `
                    <button class="btn btn-primary" type="button" style="padding: 0.35rem 0.8rem; font-size: 0.8rem;" onclick="respondToRequest('${req.id}', 'Accepted')">Accept</button>
                    <button class="btn btn-outline" type="button" style="padding: 0.35rem 0.8rem; font-size: 0.8rem;" onclick="respondToRequest('${req.id}', 'Rejected')">Reject</button>
                ` : `
                    <span style="background: rgba(168, 85, 247, 0.15); color: var(--primary); padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${req.status}</span>
                `}
            </div>
        </div>
    `).join('');
}

function respondToRequest(reqId, action) {
    const req = hostRequests.find(r => r.id === reqId);
    if (req) {
        req.status = action;
        if (action === 'Accepted') {
            hostStats.bookings += 1;
            hostStats.revenue += 350;
            updateHostStatsDisplay();
        }
        alert(`Request ${action.toLowerCase()} for ${req.user}!`);
        renderHostRequests();
    }
}

function updateHostStatsDisplay() {
    const revEl = document.getElementById('host-stat-revenue');
    const bookEl = document.getElementById('host-stat-bookings');
    const balEl = document.getElementById('host-payout-balance');

    if (revEl) revEl.innerText = `₹${hostStats.revenue.toLocaleString()}`;
    if (bookEl) bookEl.innerText = hostStats.bookings;
    if (balEl) balEl.innerText = `₹${hostStats.revenue.toLocaleString()}`;
}

// WITHDRAWAL & SETTINGS HANDLERS
function handleHostWithdrawal() {
    const upi = document.getElementById('host-upi-id').value;
    const amount = document.getElementById('host-withdraw-amount').value;

    if (!upi || !amount) {
        alert("Please provide valid UPI ID and withdrawal amount.");
        return;
    }

    if (amount > hostStats.revenue) {
        alert("Insufficient balance!");
        return;
    }

    hostStats.revenue -= parseFloat(amount);
    updateHostStatsDisplay();
    alert(`Payout request of ₹${amount} sent to ${upi} successfully!`);
}

function saveHostSettings(e) {
    e.preventDefault();
    alert("Host operating preferences saved successfully!");
}
// ==========================================
// ADMIN DASHBOARD NAVIGATION
// ==========================================

function clickAdminSidebar(tab, element) {

    // Get all admin content sections
    const sections = document.querySelectorAll('.admin-tab-content');

    // Hide all admin sections
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show the selected section
    const selectedSection = document.getElementById('admin-content-' + tab);

    if (selectedSection) {
        selectedSection.classList.add('active');
    }

    // Remove active styling from all sidebar links
    const links = document.querySelectorAll('.admin-side-link');

    links.forEach(link => {
        link.classList.remove('active');
    });

    // Highlight the clicked sidebar link
    element.classList.add('active');
}

function toggleUserStatus(button) {
    const row = button.closest('tr');
    const status = row.querySelector('.admin-status');

    if (status.classList.contains('active-status')) {
        status.classList.remove('active-status');
        status.classList.add('suspended-status');
        status.textContent = 'Suspended';

        button.textContent = 'Activate';
        button.className = 'btn btn-primary';
    } else {
        status.classList.remove('suspended-status');
        status.classList.add('active-status');
        status.textContent = 'Active';

        button.textContent = 'Suspend';
        button.className = 'btn btn-secondary';
    }
}

document.getElementById('admin-user-search').addEventListener('input', function () {
    const searchValue = this.value.toLowerCase();
    const rows = document.querySelectorAll('#admin-users-list tr');

    rows.forEach(function (row) {
        const userDetails = row.textContent.toLowerCase();

        if (userDetails.includes(searchValue)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
});

function approveHost(button) {
    const row = button.closest('tr');
    const status = row.querySelector('.admin-status');

    status.textContent = 'Approved';
    status.classList.remove('suspended-status');
    status.classList.add('active-status');

    button.parentElement.innerHTML = 'Approved';
}

function rejectHost(button) {
    const row = button.closest('tr');
    const status = row.querySelector('.admin-status');

    status.textContent = 'Rejected';
    status.classList.remove('suspended-status');
    status.classList.add('rejected-status');

    button.parentElement.innerHTML = 'Rejected';
}

function resolveTicket(button) {
    const row = button.closest('tr');
    const status = row.querySelector('.admin-status');

    status.textContent = 'Resolved';

    status.classList.remove('suspended-status');
    status.classList.add('active-status');

    button.parentElement.textContent = 'Completed';
}

function toggleStationStatus(button) {
    const row = button.closest('tr');
    const status = row.querySelector('.admin-status');

    if (status.classList.contains('active-status')) {
        status.classList.remove('active-status');
        status.classList.add('suspended-status');

        status.textContent = 'Disabled';
        button.textContent = 'Enable';
        button.className = 'btn btn-primary';

    } else {
        status.classList.remove('suspended-status');
        status.classList.add('active-status');

        status.textContent = 'Active';
        button.textContent = 'Disable';
        button.className = 'btn btn-secondary';
    }
}