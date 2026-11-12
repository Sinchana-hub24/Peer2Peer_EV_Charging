# EV Share Charge ⚡

**Peer-to-Peer Electric Vehicle Charging Network**

EV Share Charge is a web-based platform designed to bridge the gap in urban EV charging infrastructure by connecting EV drivers with residential and commercial charger hosts. Built with a focus on role isolation, real-time telemetry, and seamless slot booking, the platform provides dedicated operational portals for Drivers, Hosts, and Platform Administrators.

---

## Key Features

### 1. Role-Isolated Architecture
- **Context-Aware Authentication:** Entry points dynamically adapt based on user intent—clicking **"Host a Charger"** restricts authentication strictly to Host and Admin roles, while general sign-in opens the Driver workspace.
- **Dedicated Workspaces:** Once authenticated, public landing navigation is completely hidden, providing a distraction-free, single-role interface with essential session telemetry in the header.

### 2. Driver Portal
- **Interactive Bengaluru Charger Map:** Custom vector map displaying live hub locations, connector types (CCS2, Type 2), real-time availability, and per-kWh tariff rates in `₹`.
- **Smart Filtering & Slot Booking:** Filter stations by availability or charger type and reserve charging slots with instant cost calculation.
- **Digital Wallet & UPI Top-Up:** Integrated wallet management supporting instant balance recharges via UPI and transaction history tracking.

### 3. Host Console
- **Station Management:** List new private or semi-public chargers with custom power output (kW), connector specifications, and hourly/unit pricing.
- **Booking Request Workflow:** Approve or decline incoming driver charging requests in real time.
- **Revenue & Payouts:** Track gross earnings, active port utilization, and trigger instant UPI withdrawals.

### 4. Admin Control Panel
- **Network Moderation:** Review and approve/reject pending Host KYC and station verification requests.
- **User & Fleet Oversight:** Monitor active drivers, hosts, platform revenue, and system health metrics from a unified dashboard.
- **Integrated AI Assistant:** Floating support widget providing instant platform guidance and troubleshooting.

---

## Tech Stack

- **Frontend Framework:** React 18 (Vite)
- **Styling:** Tailwind CSS (Custom Midnight Carbon `#111916` & Electric Volt Lime `#D9FF54` theme)
- **Icons:** Lucide React
- **Version Control:** Git & GitHub

---

## Project Structure

```text
peer2peercharging/
├── index.html              # Application entry point
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS plugins
├── README.md               # Project documentation
└── src/
    ├── main.jsx            # React DOM root renderer
    ├── index.css           # Tailwind directives and base styles
    └── App.jsx             # Core application, routing logic, and role portals