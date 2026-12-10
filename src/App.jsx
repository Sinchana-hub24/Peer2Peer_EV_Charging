// EV Share Charge
import React, { useState, useEffect } from 'react';
import {
  loginUser,
  getCurrentUser,
  clearToken,
  getToken,
  getStations,
  getMyStations,
  getMyBookings,
  getWallet,
  createBooking,
  createStation,
  updateStationStatus,
  updateBookingStatus,
  topUpWallet,
  rescheduleBooking,
  withdrawWallet,
  getHostEarnings,
  getAdminUsers,
  updateAdminUserStatus,
  getAdminStations,
  getAdminBookings,
  getAdminDashboard,
  getKYCRequests,
  reviewKYC,
  getMyReviews,
  submitReview,
  askVoltBot,
  registerUser,
  createAdminHost,
  getArrayResponse
} from './api';
import {
  Zap,
  Search,
  MapPin,
  SlidersHorizontal,
  Filter,
  Clock,
  CreditCard,
  Plus,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Shield,
  Building,
  Calendar,
  DollarSign,
  Power,
  LogOut,
  MessageSquare,
  Send,
  X,
  ChevronRight,
  ArrowUpRight,
  Check,
  Settings,
  Navigation,
  RefreshCw,
  Star,
  Car,
  ChevronDown,
  Info,
  ShieldCheck,
  TrendingUp,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';


// --- INITIAL MOCK DATA ---
const INITIAL_STATIONS = [
  {
    id: 'st-1',
    name: 'Koramangala Green Hub',
    address: '80 Feet Rd, 4th Block, Koramangala, Bengaluru',
    lat: 12.9352,
    lng: 77.6245,
    power: '60 kW Fast DC',
    connector: 'CCS2 / Type 2',
    price: 18.5,
    status: 'active',
    rating: 4.8,
    reviews: 42,
    host: 'Aarav Sharma',
    hostId: 'h-101',
    availableSlots: ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '17:00 - 18:00'],
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'st-2',
    name: 'Indiranagar Solar Plug',
    address: '100 Feet Rd, Indiranagar, Bengaluru',
    lat: 12.9784,
    lng: 77.6408,
    power: '22 kW AC Dual',
    connector: 'Type 2',
    price: 14.0,
    status: 'active',
    rating: 4.9,
    reviews: 89,
    host: 'Priya Nair',
    hostId: 'h-102',
    availableSlots: ['10:00 - 11:00', '13:00 - 14:00', '15:30 - 16:30', '18:00 - 19:00'],
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'st-3',
    name: 'Whitefield Tech Park ChargePoint',
    address: 'ITPL Main Rd, Whitefield, Bengaluru',
    lat: 12.9850,
    lng: 77.7260,
    power: '120 kW Ultra-Fast',
    connector: 'CCS2 High Power',
    price: 22.0,
    status: 'active',
    rating: 4.6,
    reviews: 31,
    host: 'TechPark Admin',
    hostId: 'h-103',
    availableSlots: ['08:00 - 09:00', '12:00 - 13:00', '16:00 - 17:00'],
    image: 'https://images.unsplash.com/photo-1647166545674-ce28ce93bdca?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'st-4',
    name: 'HSR Layout Eco Volt',
    address: '27th Main Rd, HSR Layout Sector 1, Bengaluru',
    lat: 12.9121,
    lng: 77.6445,
    power: '15 kW AC Wallbox',
    connector: 'Type 2',
    price: 12.5,
    status: 'offline',
    rating: 4.5,
    reviews: 19,
    host: 'Rohan Gupta',
    hostId: 'h-104',
    availableSlots: [],
    image: 'https://images.unsplash.com/photo-1558441719-67450807e98a?auto=format&fit=crop&q=80&w=600'
  }
];

const INITIAL_BOOKINGS = [
  {
    id: 'bk-901',
    stationId: 'st-1',
    stationName: 'Koramangala Green Hub',
    date: '2026-11-14',
    timeSlot: '11:00 - 12:00',
    status: 'Confirmed',
    cost: 18.5,
    driverName: 'Rahul Verma',
    vehicle: 'Nexon EV Max (KA-01-EQ-9921)'
  },
  {
    id: 'bk-902',
    stationId: 'st-2',
    stationName: 'Indiranagar Solar Plug',
    date: '2026-11-15',
    timeSlot: '15:30 - 16:30',
    status: 'Pending Host Approval',
    cost: 14.0,
    driverName: 'Rahul Verma',
    vehicle: 'Nexon EV Max (KA-01-EQ-9921)'
  }
];

const INITIAL_USERS = [
  { id: 'usr-1', name: 'Rahul Verma', email: 'rahul.driver@voltshare.in', role: 'driver', status: 'active', joined: 'Oct 2025', wallet: 450.0 },
  { id: 'usr-2', name: 'Aarav Sharma', email: 'aarav.host@voltshare.in', role: 'host', status: 'active', joined: 'Aug 2025', wallet: 3420.0, kyc: 'verified' },
  { id: 'usr-3', name: 'Priya Nair', email: 'priya.host@voltshare.in', role: 'host', status: 'active', joined: 'Sep 2025', wallet: 1890.0, kyc: 'pending' },
  { id: 'usr-4', name: 'Karan Mehta', email: 'karan.admin@voltshare.in', role: 'admin', status: 'active', joined: 'Jan 2025', wallet: 0.0 }
];

const INITIAL_KYC_REQUESTS = [
  { id: 'kyc-101', hostName: 'Priya Nair', email: 'priya.host@voltshare.in', propertyType: 'Residential Gated Complex', documentType: 'Aadhaar + Electricity Bill', date: '2026-11-10', status: 'pending' },
  { id: 'kyc-102', hostName: 'Vikram Singh', email: 'vikram.host@voltshare.in', propertyType: 'Commercial Mall Lot', documentType: 'Trade License + GST', date: '2026-11-11', status: 'pending' }
];

export default function App() {
  // Navigation & User Context
  const [authMode, setAuthMode] = useState("login");
  const [registerName, setRegisterName] = useState("");
  const [registerPropertyType, setRegisterPropertyType] = useState("");
  const [registerDocumentType, setRegisterDocumentType] = useState("");

  const [newHost, setNewHost] = useState({
    name: "",
    email: "",
    password: "",
    property_type: "",
    document_type: ""
  });
  const [currentUser, setCurrentUser] = useState(null); // null when logged out
  const [publicTab, setPublicTab] = useState('home'); // 'home' | 'explore' | 'how-it-works' | 'hosts' | 'community'
  const [activeTab, setActiveTab] = useState('dashboard'); // internal role tab

  // Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRoleTab, setAuthRoleTab] = useState('driver'); // 'driver' | 'host' | 'admin'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // Domain States
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [kycRequests, setKycRequests] = useState(INITIAL_KYC_REQUESTS);

  // Driver states
  const [driverWallet, setDriverWallet] = useState(450.0);
  const [selectedStation, setSelectedStation] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSlot, setBookingSlot] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPower, setFilterPower] = useState('all');

  // Reschedule state
  const [rescheduleBookingId, setRescheduleBookingId] = useState(null);
  const [rescheduleSlot, setRescheduleSlot] = useState('');

  // Host states
  const [hostEarnings, setHostEarnings] = useState(3420.0);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('1000');
  const [newStation, setNewStation] = useState({
    name: '',
    address: '',
    power: '22 kW AC',
    connector: 'Type 2',
    price: '15.0'
  });

  // UI / Toast / AI Assistant
  const [toastMessage, setToastMessage] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { sender: 'bot', text: 'Hello! I am VoltBot. How can I assist with your EV charging today?' }
  ]);
  const [myReviews, setMyReviews] = useState([]);
  const [reviewDrafts, setReviewDrafts] = useState({});

  // Trigger Toast helper
  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Load the driver's live data from the backend.
  const loadRoleData = async (roleOverride = currentUser?.role) => {
    if (!roleOverride) return;

    setDataLoading(true);

    const normalizeStations = (items) =>
      getArrayResponse(items).map((st, index) => ({
        ...st,
        id: st.id ?? `st-${st.db_id ?? index}`,
        db_id: st.db_id ?? st.id,
        name: st.name ?? 'Charging Station',
        address: st.address ?? '',
        power: st.power ?? '',
        connector: st.connector ?? '',
        price: Number(st.price ?? 0),
        status: String(st.status ?? 'offline').toLowerCase(),
        rating: Number(st.rating ?? 0),
        reviews: Number(st.reviews ?? 0),
        host: st.host ?? '',
        availableSlots: st.available_slots ?? st.availableSlots ?? [],
        image: st.image ?? ''
      }));

    const normalizeBookings = (items) =>
      getArrayResponse(items).map((bk, index) => {
        const rawStatus = String(bk.status ?? 'pending').toLowerCase();
        const status = rawStatus.includes('pending')
          ? 'Pending Host Approval'
          : rawStatus === 'approved' || rawStatus === 'confirmed'
          ? 'Confirmed'
          : rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);

        return {
          ...bk,
          id: bk.id ?? `bk-${bk.db_id ?? index}`,
          db_id: bk.db_id ?? bk.id,
          stationName: bk.station_name ?? bk.stationName ?? '',
          stationId: bk.station_id ?? bk.stationId,
          date: bk.date ?? '',
          timeSlot: bk.time_slot ?? bk.timeSlot ?? '',
          status,
          cost: Number(bk.cost ?? 0),
          driverName: bk.driver_name ?? bk.driverName ?? '',
          vehicle: bk.vehicle ?? ''
        };
      });

    try {
      if (roleOverride === 'driver') {
                const [
          stationData,
          bookingData,
          walletData,
          earningData,
          hostKycData
        ] = await Promise.all([
          getMyStations(),
          getMyBookings(),
          getWallet(),
          getHostEarnings(),
          getKYCRequests()
        ]);

        setStations(normalizeStations(stationData));
        setBookings(normalizeBookings(bookingData));
        setHostEarnings(Number(earningData.balance ?? walletData.balance ?? 0));
        setKycRequests(getArrayResponse(hostKycData));
      }

      if (roleOverride === 'host') {
        const [stationData, bookingData, walletData, earningData] =
          await Promise.all([
            getMyStations(),
            getMyBookings(),
            getWallet(),
            getHostEarnings()
          ]);

        setStations(normalizeStations(stationData));
        setBookings(normalizeBookings(bookingData));
        setHostEarnings(Number(earningData.balance ?? walletData.balance ?? 0));
      }

      if (roleOverride === 'admin') {
        const [
          userData,
          stationData,
          bookingData,
          kycData,
          dashboardData
        ] = await Promise.all([
          getAdminUsers(),
          getAdminStations(),
          getAdminBookings(),
          getKYCRequests(),
          getAdminDashboard()
        ]);

        setUsers(getArrayResponse(userData));
        setStations(normalizeStations(stationData));
        setBookings(normalizeBookings(bookingData));
        setKycRequests(getArrayResponse(kycData));
      }
    } catch (error) {
      showToast(error.message || 'Unable to refresh dashboard data', 'error');
    } finally {
      setDataLoading(false);
    }
  };

  const loadDriverData = () => loadRoleData('driver');


  // Restore an existing login after a page refresh.
  useEffect(() => {
    const restoreSession = async () => {
      if (!getToken()) return;
      try {
        const user = await getCurrentUser();
        setCurrentUser({
          id: user.id,
          db_id: user.db_id ?? user.id,
          name: user.name,
          email: user.email,
          role: user.role
        });

        if (user.role === 'driver') setActiveTab('explore');
        if (user.role === 'host') setActiveTab('stations');
        if (user.role === 'admin') setActiveTab('users');

        await loadRoleData(user.role);
      } catch {
        clearToken();
        setCurrentUser(null);
      }
    };
    restoreSession();
  }, []);
    useEffect(() => {
      if (!currentUser) return;

      loadRoleData(currentUser.role);

      const refreshId = setInterval(() => {
        loadRoleData(currentUser.role);
      }, 10000);

      return () => clearInterval(refreshId);
    }, [currentUser?.id, currentUser?.role]);
    useEffect(() => {
    getStations()
      .then(data => {
        const items = getArrayResponse(data);
        if (items.length > 0) {
          setStations(items.map((st, index) => ({
            ...st,
            id: st.id ?? `st-${st.db_id ?? index}`,
            db_id: st.db_id ?? st.id,
            price: Number(st.price ?? 0),
            status: String(st.status ?? 'offline').toLowerCase(),
            availableSlots: st.available_slots ?? st.availableSlots ?? []
          })));
        }
      })
      .catch(() => {
        // Keep the landing page available if the API is offline.
      });
  }, []);
  

  // --- AUTH HANDLERS ---
  const handleOpenAuth = (role) => {
    setAuthRoleTab(role);
    setAuthError('');

    if (role === 'driver') {
      setAuthEmail('rahul.driver@voltshare.in');
    } else if (role === 'host') {
      setAuthEmail('aarav.host@voltshare.in');
    } else if (role === 'admin') {
      setAuthEmail('karan.admin@voltshare.in');
    }

    setAuthPassword('');
    setAuthModalOpen(true);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoginLoading(true);

    try {
      await loginUser(authEmail.trim(), authPassword, authRoleTab);
      const user = await getCurrentUser();

      setCurrentUser({
        id: user.id,
        db_id: user.db_id ?? user.id,
        name: user.name,
        email: user.email,
        role: user.role
      });

      if (user.role === 'driver') setActiveTab('explore');
      if (user.role === 'host') setActiveTab('stations');
      if (user.role === 'admin') setActiveTab('users');

      await loadRoleData(user.role);

      setAuthModalOpen(false);
      setAuthPassword('');
      showToast(`Welcome back, ${user.name}!`);
    } catch (error) {
      clearToken();
      setAuthError(error.message || 'Invalid email or password');
    } finally {
      setLoginLoading(false);
    }
  };
  const handleRegisterSubmit = async (e) => {
  e.preventDefault();
  setAuthError("");
  setLoginLoading(true);

  try {
    const payload = {
      name: registerName.trim(),
      email: authEmail.trim(),
      password: authPassword,
      role: authRoleTab
    };

    if (authRoleTab === "host") {
      payload.property_type = registerPropertyType.trim();
      payload.document_type = registerDocumentType.trim();

      if (!payload.property_type || !payload.document_type) {
        throw new Error("Hosts must provide property and document details.");
      }
    }

    const result = await registerUser(payload);
    const user = result.user;

    setCurrentUser({
      id: user.id,
      db_id: user.db_id ?? user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });

    setActiveTab(user.role === "host" ? "stations" : "explore");

    await loadRoleData(user.role);

    setAuthModalOpen(false);
    setAuthMode("login");
    setAuthPassword("");
    showToast(
      user.role === "host"
        ? "Account created. Please wait for admin KYC approval."
        : "Your VoltShare account has been created!"
    );
  } catch (error) {
    clearToken();
    setAuthError(error.message || "Registration failed.");
  } finally {
    setLoginLoading(false);
  }
};

const handleCreateHost = async (e) => {
  e.preventDefault();

  try {
    await createAdminHost(newHost);
    setNewHost({
      name: "",
      email: "",
      password: "",
      property_type: "",
      document_type: ""
    });

    await loadRoleData("admin");
    showToast("Host account created. KYC is now pending approval.");
  } catch (error) {
    showToast(error.message || "Could not create host account.", "error");
  }
};

  const handleLogout = () => {
    clearToken();
    setCurrentUser(null);
    setPublicTab('home');
    setAuthPassword('');
    setAuthError('');
    setStations(INITIAL_STATIONS);
    setBookings(INITIAL_BOOKINGS);
    setDriverWallet(450.0);
    showToast('Signed out successfully.');
  };

  // --- DRIVER ACTIONS ---
  const handleConfirmBooking = async () => {
    if (!bookingSlot) {
      showToast('Please select a time slot', 'error');
      return;
    }
    if (!bookingDate) {
      showToast('Please select a booking date', 'error');
      return;
    }
    if (!selectedStation?.db_id || !Number.isInteger(Number(selectedStation.db_id))) {
      showToast('Station ID is missing. Refresh the station list.', 'error');
      return;
    }

    try {
      await createBooking({
        station_id: Number(selectedStation.db_id),
        date: bookingDate,
        time_slot: bookingSlot,
        vehicle: 'Nexon EV Max (KA-01-EQ-9921)'
      });

      await loadDriverData();
      setBookingModalOpen(false);
      setBookingSlot('');
      showToast(`Booking request submitted for ${selectedStation.name}.`);
    } catch (error) {
      showToast(error.message || 'Booking failed', 'error');
    }
  };

  const handleTopUpWallet = async (e) => {
    e.preventDefault();
    const amt = Number(topUpAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }

    try {
      await topUpWallet(amt);
      const wallet = await getWallet();
      const balance = wallet.balance ?? wallet.wallet_balance ?? wallet.balance_amount;
      if (balance !== undefined && balance !== null) {
        setDriverWallet(Number(balance));
      }
      setTopUpModalOpen(false);
      showToast(`₹${amt.toFixed(2)} added to your wallet.`);
    } catch (error) {
      showToast(error.message || 'Wallet top-up failed', 'error');
    }
  };

  const handleReschedule = async (bookingId) => {
    if (!rescheduleSlot) {
      showToast('Please choose a new time slot', 'error');
      return;
    }
    const booking = bookings.find(b => b.id === bookingId);
    const backendId = booking?.db_id ?? booking?.id;
    if (backendId === undefined || backendId === null || !Number.isInteger(Number(backendId))) {
      showToast('Booking ID is missing. Refresh your bookings.', 'error');
      return;
    }

    try {
      await rescheduleBooking(Number(backendId), booking.date, rescheduleSlot);
      await loadDriverData();
      setRescheduleBookingId(null);
      setRescheduleSlot('');
      showToast('Booking rescheduled successfully!');
    } catch (error) {
      showToast(error.message || 'Unable to reschedule booking', 'error');
    }
  };


  const getDatabaseId = (item) =>
  Number(item?.db_id ?? String(item?.id ?? '').replace(/^(st|bk|kyc)-/, ''));

  // --- HOST ACTIONS ---
  const handleToggleStationStatus = async (id) => {
    try {
      const station = stations.find(st => st.id === id);
      if (!station) throw new Error('Station not found');

      const nextStatus = station.status === 'active' ? 'offline' : 'active';

      await updateStationStatus(getDatabaseId(station), nextStatus);
      await loadRoleData(currentUser.role);

      showToast(`${station.name} is now ${nextStatus.toUpperCase()}`);
    } catch (error) {
      showToast(error.message || 'Could not update station', 'error');
    }
  };

  const handleAddStation = async (e) => {
    e.preventDefault();

    if (!newStation.name.trim() || !newStation.address.trim()) {
      showToast('Please fill out station name and address', 'error');
      return;
    }

    try {
      await createStation({
        name: newStation.name.trim(),
        address: newStation.address.trim(),
        lat: 12.95,
        lng: 77.65,
        power: newStation.power,
        connector: newStation.connector || 'Type 2',
        price: Number(newStation.price),
        image: ''
      });

      await loadRoleData('host');

      setNewStation({
        name: '',
        address: '',
        power: '22 kW AC',
        connector: 'Type 2',
        price: '15.0'
      });

      showToast('Station saved to the shared database!');
    } catch (error) {
      showToast(error.message || 'Could not create station', 'error');
    }
  };

  const handleHostApproveBooking = async (id) => {
    try {
      const booking = bookings.find(b => b.id === id);
      if (!booking) throw new Error('Booking not found');

      await updateBookingStatus(getDatabaseId(booking), 'Approved');
      await loadRoleData('host');

      showToast('Booking approved. Driver and host data refreshed.');
    } catch (error) {
      showToast(error.message || 'Could not approve booking', 'error');
    }
  };

  const handleHostDeclineBooking = async (id) => {
    try {
      const booking = bookings.find(b => b.id === id);
      if (!booking) throw new Error('Booking not found');

      await updateBookingStatus(getDatabaseId(booking), 'Declined');
      await loadRoleData('host');

      showToast('Booking declined and driver refund processed.');
    } catch (error) {
      showToast(error.message || 'Could not decline booking', 'error');
    }
  };

  const handleWithdrawFunds = async (e) => {
    e.preventDefault();

    const amount = Number(withdrawAmount);

    if (!Number.isFinite(amount) || amount <= 0 || amount > hostEarnings) {
      showToast('Enter a valid amount within your available balance', 'error');
      return;
    }

    try {
      await withdrawWallet(amount);
      await loadRoleData('host');
      setWithdrawModalOpen(false);
      showToast(`₹${amount.toFixed(2)} withdrawal recorded.`);
    } catch (error) {
      showToast(error.message || 'Withdrawal failed', 'error');
    }
  };

  // --- ADMIN ACTIONS ---
  const handleToggleUserStatus = async (userId) => {
    try {
      const target = users.find(u => String(u.id) === String(userId));
      if (!target) throw new Error('User not found');

      const nextStatus = target.status === 'active' ? 'suspended' : 'active';

      await updateAdminUserStatus(getDatabaseId(target), nextStatus);
      await loadRoleData('admin');

      showToast(`User status changed to ${nextStatus}.`);
    } catch (error) {
      showToast(error.message || 'Could not update user', 'error');
    }
  };

  const handleApproveKYC = async (kycId) => {
    try {
      await reviewKYC(getDatabaseId({ id: kycId }), 'approved');
      await loadRoleData('admin');
      showToast('KYC request approved.');
    } catch (error) {
      showToast(error.message || 'Could not approve KYC', 'error');
    }
  };

  const handleRejectKYC = async (kycId) => {
    try {
      await reviewKYC(getDatabaseId({ id: kycId }), 'rejected');
      await loadRoleData('admin');
      showToast('KYC request rejected.');
    } catch (error) {
      showToast(error.message || 'Could not reject KYC', 'error');
    }
  };

  // --- DRIVER REVIEWS ---
  const handleSubmitReview = async (booking) => {
    const draft = reviewDrafts[booking.id] || {};
    const rating = Number(draft.rating || 5);
    const comment = draft.comment || '';

    try {
      await submitReview(getDatabaseId(booking), rating, comment);
      await loadRoleData('driver');
      setReviewDrafts(prev => ({
        ...prev,
        [booking.id]: { rating: 5, comment: '' }
      }));
      showToast('Thank you! Your review has been saved.');
    } catch (error) {
      showToast(error.message || 'Could not submit review', 'error');
    }
  };

  // --- AI ASSISTANT ---
  const handleSendAiMessage = async (e) => {
    e.preventDefault();

    const message = aiInput.trim();
    if (!message) return;

    setAiMessages(prev => [...prev, { sender: 'user', text: message }]);
    setAiInput('');

    try {
      const result = await askVoltBot(message);
      setAiMessages(prev => [
        ...prev,
        { sender: 'bot', text: result.reply || 'I could not generate a response.' }
      ]);
    } catch (error) {
      setAiMessages(prev => [
        ...prev,
        { sender: 'bot', text: error.message || 'VoltBot is temporarily unavailable.' }
      ]);
    }
  };


  // Filtered station list for search
  const filteredStations = stations.filter(st => {
    const matchesQuery = st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.address.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterPower === 'fast') return matchesQuery && st.power.includes('Fast');
    if (filterPower === 'ac') return matchesQuery && st.power.includes('AC');
    return matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#111916] text-[#F4F6F0] font-sans relative selection:bg-[#D9FF54] selection:text-[#111916] flex flex-col">
      {/* Background Architectural Grid Pattern */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20 z-0"
        style={{
          backgroundImage: `linear-gradient(to right, #23322B 1px, transparent 1px), linear-gradient(to bottom, #23322B 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      {/* TOAST NOTIFICATION FLOATING BANNER */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 animate-bounce">
          <div className={`flex items-center gap-3 px-5 py-3 border shadow-2xl ${toastMessage.type === 'error'
              ? 'bg-[#2A1616] border-[#FF5555] text-[#FF8888]'
              : 'bg-[#16201C] border-[#D9FF54] text-[#D9FF54]'
            }`}>
            {toastMessage.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
            <span className="text-sm font-semibold">{toastMessage.msg}</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE A: PUBLIC MAIN LANDING & MAIN NAVBAR (WHEN LOGGED OUT)               */}
      {/* ========================================================================= */}
      {!currentUser && (
        <div className="relative z-10 flex flex-col min-h-screen">
          {/* PUBLIC MAIN NAVBAR */}
          <nav className="border-b border-[#2D3F36] bg-[#111916]/90 backdrop-blur-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">

              {/* Brand Logo */}
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => setPublicTab('home')}>
                <div className="w-10 h-10 bg-[#D9FF54] flex items-center justify-center font-black text-[#111916] text-xl">
                  ⚡
                </div>
                <div>
                  <span className="text-xl font-extrabold tracking-tight text-[#F4F6F0]">VOLTSHARE</span>
                  <span className="text-[10px] block font-mono text-[#D9FF54] uppercase tracking-widest">P2P EV Network</span>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A3B3AA]">
                <button
                  onClick={() => setPublicTab('home')}
                  className={`hover:text-[#D9FF54] transition-colors ${publicTab === 'home' ? 'text-[#D9FF54] font-semibold' : ''}`}
                >
                  Home
                </button>
                <button
                  onClick={() => setPublicTab('explore')}
                  className={`hover:text-[#D9FF54] transition-colors ${publicTab === 'explore' ? 'text-[#D9FF54] font-semibold' : ''}`}
                >
                  Explore Chargers
                </button>
                <button
                  onClick={() => setPublicTab('how-it-works')}
                  className={`hover:text-[#D9FF54] transition-colors ${publicTab === 'how-it-works' ? 'text-[#D9FF54] font-semibold' : ''}`}
                >
                  How it Works
                </button>
                <button
                  onClick={() => handleOpenAuth('host')}
                  className="hover:text-[#D9FF54] transition-colors"
                >
                  For Hosts
                </button>
              </div>

              {/* ACTION BUTTON CONTAINER (SIGN IN & HOST A CHARGER SIDE-BY-SIDE) */}
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => handleOpenAuth('driver')}
                  className="inline-flex items-center justify-center h-10 px-5 rounded-none border border-[#2D3F36] bg-[#16201C] text-[#F4F6F0] text-sm font-semibold whitespace-nowrap hover:border-[#D9FF54] hover:text-[#D9FF54] transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleOpenAuth('host')}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-5 bg-[#D9FF54] text-[#111916] text-sm font-bold whitespace-nowrap hover:bg-[#c8f03e] transition-colors"
                >
                  Host a Charger <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </nav>

          {/* PUBLIC TAB CONTENTS */}
          <main className="flex-grow">
            {publicTab === 'home' && (
              <div>
                {/* Hero Section */}
                <section className="relative px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto border-b border-[#2D3F36]">
                  <div className="grid lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#16201C] border border-[#2D3F36] text-[#D9FF54] text-xs font-mono tracking-wider uppercase">
                        <span className="w-2 h-2 rounded-full bg-[#D9FF54] animate-pulse"></span>
                        India's Premier Community EV Network
                      </div>
                      <h1 className="text-4xl sm:text-6xl font-black text-[#F4F6F0] leading-none tracking-tight">
                        SHARE YOUR POWER. <br />
                        <span className="text-[#D9FF54]">CHARGE ANYWHERE.</span>
                      </h1>
                      <p className="text-lg text-[#A3B3AA] max-w-2xl">
                        Monetize your residential or commercial EV wallbox or find verified community charging hubs in real time with instant UPI payouts.
                      </p>
                      <div className="pt-4 flex flex-wrap gap-4">
                        <button
                          onClick={() => handleOpenAuth('driver')}
                          className="px-8 py-4 bg-[#D9FF54] text-[#111916] font-bold text-base hover:bg-[#c8f03e] transition-colors inline-flex items-center gap-2"
                        >
                          Explore Chargers ↗
                        </button>
                        <button
                          onClick={() => handleOpenAuth('host')}
                          className="px-8 py-4 bg-[#16201C] border border-[#2D3F36] text-[#F4F6F0] font-bold text-base hover:border-[#D9FF54] hover:text-[#D9FF54] transition-colors inline-flex items-center gap-2"
                        >
                          List Your Charger &gt;
                        </button>
                      </div>

                      {/* Stat Counters */}
                      <div className="grid grid-cols-3 gap-6 pt-10 border-t border-[#2D3F36]">
                        <div>
                          <div className="text-3xl font-extrabold text-[#D9FF54]">1,240+</div>
                          <div className="text-xs text-[#A3B3AA] uppercase tracking-wider font-mono">Active Chargers</div>
                        </div>
                        <div>
                          <div className="text-3xl font-extrabold text-[#F4F6F0]">99.4%</div>
                          <div className="text-xs text-[#A3B3AA] uppercase tracking-wider font-mono">Uptime Rate</div>
                        </div>
                        <div>
                          <div className="text-3xl font-extrabold text-[#D9FF54]">₹18.5k</div>
                          <div className="text-xs text-[#A3B3AA] uppercase tracking-wider font-mono">Avg Host Monthly</div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Preview Card */}
                    <div className="lg:col-span-5 border border-[#2D3F36] bg-[#16201C] p-6 space-y-6">
                      <div className="flex justify-between items-center border-b border-[#2D3F36] pb-4">
                        <span className="text-xs font-mono uppercase text-[#D9FF54]">Live Hub Snapshot</span>
                        <span className="text-xs font-mono text-[#A3B3AA]">Bengaluru Urban</span>
                      </div>
                      <div className="space-y-4">
                        {stations.slice(0, 2).map(st => (
                          <div key={st.id} className="p-4 bg-[#111916] border border-[#2D3F36] space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-[#F4F6F0]">{st.name}</h4>
                                <p className="text-xs text-[#A3B3AA]">{st.address}</p>
                              </div>
                              <span className="px-2 py-0.5 bg-[#D9FF54]/10 text-[#D9FF54] border border-[#D9FF54]/30 text-xs font-mono">
                                {st.power}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-2 text-[#A3B3AA]">
                              <span>₹{st.price}/kWh</span>
                              <span className="text-[#D9FF54]">★ {st.rating} ({st.reviews})</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => handleOpenAuth('driver')}
                        className="w-full py-3 bg-[#23322B] text-[#F4F6F0] hover:bg-[#2D3F36] transition-colors text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
                      >
                        Sign in to View Full Map <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Cream Editorial Section */}
                <section className="bg-[#F5F3EC] text-[#111916] py-20 px-4 sm:px-6 lg:px-8">
                  <div className="max-w-7xl mx-auto space-y-12">
                    <div className="max-w-3xl space-y-4">
                      <span className="text-xs font-mono uppercase text-[#111916] font-bold tracking-widest">WHY VOLTSHARE</span>
                      <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                        Democratizing EV Infrastructure for Everyone
                      </h2>
                      <p className="text-base text-gray-700">
                        Public fast chargers are often congested or out of service. VoltShare allows private charger owners to open their plugs to verified drivers with secure booking and automated payments.
                      </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="bg-white p-8 border border-gray-300 space-y-4 shadow-sm">
                        <div className="w-12 h-12 bg-[#111916] text-[#D9FF54] flex items-center justify-center text-xl font-bold">
                          01
                        </div>
                        <h3 className="text-xl font-bold">Guaranteed Slots</h3>
                        <p className="text-sm text-gray-600">Reserve your charging window in advance. Zero waiting lines or queue ambiguity.</p>
                      </div>

                      <div className="bg-white p-8 border border-gray-300 space-y-4 shadow-sm">
                        <div className="w-12 h-12 bg-[#111916] text-[#D9FF54] flex items-center justify-center text-xl font-bold">
                          02
                        </div>
                        <h3 className="text-xl font-bold">Verified Host KYC</h3>
                        <p className="text-sm text-gray-600">Every host station undergoes rigorous document and electrical safety checks before going live.</p>
                      </div>

                      <div className="bg-white p-8 border border-gray-300 space-y-4 shadow-sm">
                        <div className="w-12 h-12 bg-[#111916] text-[#D9FF54] flex items-center justify-center text-xl font-bold">
                          03
                        </div>
                        <h3 className="text-xl font-bold">Instant UPI Wallet</h3>
                        <p className="text-sm text-gray-600">Seamless automated billing per kWh directly from your Volt Wallet with instant host payout dispatches.</p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {publicTab === 'explore' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2D3F36] pb-6">
                  <div>
                    <h2 className="text-2xl font-black text-[#F4F6F0]">EXPLORE CHARGING STATIONS</h2>
                    <p className="text-sm text-[#A3B3AA]">Browse active P2P stations across the network</p>
                  </div>
                  <button
                    onClick={() => handleOpenAuth('driver')}
                    className="px-5 py-2.5 bg-[#D9FF54] text-[#111916] font-bold text-sm hover:bg-[#c8f03e] transition-colors"
                  >
                    Sign In to Book Slots
                  </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stations.map(st => (
                    <div key={st.id} className="bg-[#16201C] border border-[#2D3F36] overflow-hidden group">
                      <div className="h-44 bg-[#111916] relative overflow-hidden">
                        <img src={st.image} alt={st.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <span className={`absolute top-3 right-3 px-2 py-1 text-xs font-mono uppercase border ${st.status === 'active' ? 'bg-[#16201C]/90 text-[#D9FF54] border-[#D9FF54]' : 'bg-[#2A1616] text-[#FF5555] border-[#FF5555]'
                          }`}>
                          {st.status}
                        </span>
                      </div>
                      <div className="p-6 space-y-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-lg text-[#F4F6F0]">
                            {st.name}
                          </h3>

                          <span className="text-xs text-[#D9FF54] font-mono">
                            ★ {Number(st.rating || 0).toFixed(1)}
                            <span className="text-[#A3B3AA]">
                              {" "}({st.reviews || 0} reviews)
                            </span>
                          </span>
                        </div>
                          <p className="text-xs text-[#A3B3AA] flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" /> {st.address}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-[#2D3F36]">
                          <span className="text-[#D9FF54]">{st.power}</span>
                          <span className="text-[#F4F6F0] font-bold">₹{st.price} / kWh</span>
                        </div>
                        <button
                          onClick={() => handleOpenAuth('driver')}
                          className="w-full py-2.5 bg-[#23322B] text-[#F4F6F0] hover:bg-[#D9FF54] hover:text-[#111916] font-semibold text-xs transition-colors uppercase tracking-wider"
                        >
                          Sign In to Reserve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {publicTab === 'how-it-works' && (
              <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
                <div className="text-center space-y-4">
                  <h2 className="text-3xl font-black text-[#F4F6F0]">HOW VOLTSHARE WORKS</h2>
                  <p className="text-sm text-[#A3B3AA]">Simple 4-step process for drivers & hosts</p>
                </div>
                <div className="space-y-6">
                  {[
                    { title: '1. Create an Account', desc: 'Sign in as an EV Driver or Host. Drivers manage charging wallets while Hosts verify property details.' },
                    { title: '2. Find or List Chargers', desc: 'Drivers search local stations by charging speed and availability. Hosts publish wallboxes with custom rates.' },
                    { title: '3. Reserve & Plug-In', desc: 'Book exact time slots. Arrive at the host location, connect your EV, and monitor live charging.' },
                    { title: '4. Automated UPI Settlement', desc: 'Wallet balance settles kWh used automatically. Hosts withdraw earnings instantly to their UPI address.' }
                  ].map((step, idx) => (
                    <div key={idx} className="bg-[#16201C] border border-[#2D3F36] p-6 flex gap-6 items-start">
                      <div className="w-10 h-10 bg-[#D9FF54] text-[#111916] font-black flex items-center justify-center shrink-0">
                        0{idx + 1}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-[#F4F6F0]">{step.title}</h3>
                        <p className="text-sm text-[#A3B3AA] mt-1">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>

          {/* PUBLIC FOOTER */}
          <footer className="border-t border-[#2D3F36] bg-[#111916] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#D9FF54] text-[#111916] font-black flex items-center justify-center text-sm">
                  ⚡
                </div>
                <span className="font-bold text-sm tracking-wide text-[#F4F6F0]">VOLTSHARE NETWORK</span>
              </div>
              <div className="text-xs font-mono text-[#A3B3AA]">
                © 2026 VoltShare Energy Technologies India. All rights reserved.
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE B: ISOLATED ROLE WEBPAGES (WHEN LOGGED IN)                           */}
      {/* ========================================================================= */}
      {currentUser && (
        <div className="relative z-10 flex flex-col h-screen overflow-hidden bg-[#111916]">
          {/* PERSISTENT TOP NAVBAR FOR LOGGED IN USERS */}
          <header className="h-16 border-b border-[#2D3F36] bg-[#16201C] px-6 flex items-center justify-between shrink-0 z-30">
            {/* Left: Non-clickable Role Brand Identifier */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#D9FF54] text-[#111916] font-black flex items-center justify-center text-sm">
                ⚡
              </div>
              <div>
                <span className="font-bold text-base tracking-wider text-[#F4F6F0]">VOLTSHARE</span>
                <span className="ml-2 text-xs font-mono px-2 py-0.5 bg-[#23322B] text-[#D9FF54] border border-[#2D3F36] uppercase">
                  {currentUser.role} PORTAL
                </span>
              </div>
            </div>

            {/* Middle: Essential Key Role Metrics */}
            <div className="hidden md:flex items-center gap-6 font-mono text-xs">
              {currentUser.role === 'driver' && (
                <div className="flex items-center gap-2 px-3 py-1 bg-[#111916] border border-[#2D3F36]">
                  <CreditCard className="w-3.5 h-3.5 text-[#D9FF54]" />
                  <span className="text-[#A3B3AA]">Wallet Balance:</span>
                  <span className="text-[#D9FF54] font-bold">₹{driverWallet.toFixed(2)}</span>
                </div>
              )}
              {currentUser.role === 'host' && (
                <>
                  <div className="flex items-center gap-2 px-3 py-1 bg-[#111916] border border-[#2D3F36]">
                    <DollarSign className="w-3.5 h-3.5 text-[#D9FF54]" />
                    <span className="text-[#A3B3AA]">Host Earnings:</span>
                    <span className="text-[#D9FF54] font-bold">₹{hostEarnings.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-[#111916] border border-[#2D3F36]">
                    <Building className="w-3.5 h-3.5 text-[#D9FF54]" />
                    <span className="text-[#A3B3AA]">Stations:</span>
                    <span className="text-[#F4F6F0] font-bold">{stations.length}</span>
                  </div>
                </>
              )}
              {currentUser.role === 'admin' && (
                <div className="flex items-center gap-2 px-3 py-1 bg-[#111916] border border-[#2D3F36]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D9FF54]" />
                  <span className="text-[#A3B3AA]">Pending KYC:</span>
                  <span className="text-[#D9FF54] font-bold">{kycRequests.filter(k => k.status === 'pending').length}</span>
                </div>
              )}
            </div>

            {/* Right User Info & Top Navbar Logout #1 */}
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-[#F4F6F0]">{currentUser.name}</div>
                <div className="text-[10px] font-mono text-[#A3B3AA]">{currentUser.email}</div>
              </div>

              {/* LOGOUT BUTTON 1 OF 2 */}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2A1616] border border-[#FF5555]/40 text-[#FF8888] hover:bg-[#FF5555] hover:text-[#111916] text-xs font-semibold transition-colors"
                title="Log out to Main Site"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>

          {/* MAIN PORTAL BODY WITH LEFT SIDEBAR */}
          <div className="flex flex-1 overflow-hidden">
            {/* LEFT SIDEBAR NAVIGATION */}
            <aside className="w-64 border-r border-[#2D3F36] bg-[#16201C] flex flex-col justify-between p-4 shrink-0">
              <div className="space-y-6">
                <div className="px-3 text-[10px] font-mono text-[#A3B3AA] uppercase tracking-widest">
                  Menu Navigation
                </div>
                <nav className="space-y-1">
                  {currentUser.role === 'driver' && (
                    <>
                      <button
                        onClick={() => setActiveTab('explore')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'explore' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <MapPin className="w-4 h-4" /> Live Map & Hubs
                      </button>
                      <button
                        onClick={() => setActiveTab('bookings')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'bookings' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <Calendar className="w-4 h-4" /> My Bookings
                      </button>
                      <button
                        onClick={() => setActiveTab('wallet')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'wallet' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <CreditCard className="w-4 h-4" /> Volt Wallet
                      </button>
                      <button
                        onClick={() => setActiveTab('vehicles')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'vehicles' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <Car className="w-4 h-4" /> My Vehicle
                      </button>
                    </>
                  )}

                  {currentUser.role === 'host' && (
                    <>
                      <button
                        onClick={() => setActiveTab('stations')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'stations' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <Building className="w-4 h-4" /> My Chargers
                      </button>
                      <button
                        onClick={() => setActiveTab('requests')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'requests' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <Clock className="w-4 h-4" /> Booking Requests
                      </button>
                      <button
                        onClick={() => setActiveTab('revenue')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'revenue' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <TrendingUp className="w-4 h-4" /> Earnings & UPI
                      </button>
                    </>
                  )}

                  {currentUser.role === 'admin' && (
                    <>
                      <button
                        onClick={() => setActiveTab('users')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'users' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <User className="w-4 h-4" /> Users & Accounts
                      </button>
                      <button
                        onClick={() => setActiveTab('kyc')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'kyc' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <ShieldCheck className="w-4 h-4" /> Host KYC Requests
                      </button>
                      <button
                        onClick={() => setActiveTab('all-stations')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === 'all-stations' ? 'bg-[#D9FF54] text-[#111916]' : 'text-[#A3B3AA] hover:bg-[#23322B] hover:text-[#F4F6F0]'
                          }`}
                      >
                        <Layers className="w-4 h-4" /> Station Moderation
                      </button>
                    </>
                  )}
                </nav>
              </div>

              {/* LOGOUT BUTTON 2 OF 2 (BOTTOM OF LEFT SIDEBAR) */}
              <div className="pt-4 border-t border-[#2D3F36]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2A1616] border border-[#FF5555]/40 text-[#FF8888] hover:bg-[#FF5555] hover:text-[#111916] text-xs font-semibold transition-colors uppercase tracking-wider"
                >
                  <LogOut className="w-4 h-4" /> Exit Portal (Logout)
                </button>
              </div>
            </aside>

            {/* DYNAMIC ROLE DASHBOARD CONTENT AREA */}
            <main className="flex-1 overflow-y-auto p-8 bg-[#111916]">
              {/* DRIVER DASHBOARD VIEWS */}
              {currentUser.role === 'driver' && (
                <>
                  {activeTab === 'explore' && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <h2 className="text-2xl font-black text-[#F4F6F0]">DRIVER MAP & CHARGING HUBS</h2>
                          <p className="text-xs text-[#A3B3AA]">Select a pin or station card to reserve a time slot</p>
                        </div>

                        {/* Search & Power Filter */}
                        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                          <div className="relative flex-1 md:w-64">
                            <Search className="w-4 h-4 absolute left-3 top-3 text-[#A3B3AA]" />
                            <input
                              type="text"
                              placeholder="Search location..."
                              value={searchQuery}
                              onChange={e => setSearchQuery(e.target.value)}
                              className="w-full bg-[#16201C] border border-[#2D3F36] pl-9 pr-3 py-2 text-xs text-[#F4F6F0] focus:border-[#D9FF54] outline-none"
                            />
                          </div>
                          <select
                            value={filterPower}
                            onChange={e => setFilterPower(e.target.value)}
                            className="bg-[#16201C] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] outline-none"
                          >
                            <option value="all">All Power Types</option>
                            <option value="fast">DC Fast Chargers</option>
                            <option value="ac">AC Wallbox Chargers</option>
                          </select>
                        </div>
                      </div>

                      {/* Interactive Dark Architectural SVG Vector Map of Bengaluru */}
                      <div className="relative w-full h-[380px] overflow-hidden border border-[#23322B] bg-[#0E1412] select-none">
                        {/* Architectural Vector Map Canvas */}
                        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <pattern id="map-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1A2622" strokeWidth="0.8" />
                            </pattern>
                          </defs>

                          {/* Background Grid */}
                          <rect width="100%" height="100%" fill="url(#map-grid)" />

                          {/* Park Areas */}
                          <ellipse cx="40%" cy="42%" rx="45" ry="25" fill="#13221A" stroke="#1E3628" strokeWidth="0.5" />
                          <ellipse cx="38%" cy="60%" rx="35" ry="20" fill="#13221A" stroke="#1E3628" strokeWidth="0.5" />

                          {/* Lakes */}
                          <path d="M 46% 38% Q 49% 36%, 51% 40% T 48% 44% Z" fill="#112420" stroke="#1D3D37" strokeWidth="1" />
                          <path d="M 68% 62% Q 75% 58%, 78% 66% T 70% 70% Z" fill="#112420" stroke="#1D3D37" strokeWidth="1" />
                          <circle cx="28%" cy="24%" r="12" fill="#112420" stroke="#1D3D37" strokeWidth="1" />

                          {/* Major Arterial Roads & Highways */}
                          <path d="M 15% 30% C 25% 15%, 75% 15%, 85% 35% C 92% 55%, 85% 85%, 50% 88% C 25% 85%, 10% 65%, 15% 30%" fill="none" stroke="#2B3D36" strokeWidth="2.5" strokeDasharray="4 2" />
                          <path d="M 5% 48% L 95% 48%" stroke="#24352F" strokeWidth="2" fill="none" />
                          <path d="M 42% 5% L 42% 95%" stroke="#24352F" strokeWidth="2" fill="none" strokeDasharray="6 3" />
                          <path d="M 42% 48% L 85% 75%" stroke="#2F453E" strokeWidth="3" fill="none" />
                          <path d="M 42% 48% L 88% 30%" stroke="#2F453E" strokeWidth="2.5" fill="none" />
                          <path d="M 42% 48% L 10% 70%" stroke="#24352F" strokeWidth="2" fill="none" />

                          {/* Neighborhood Text Labels */}
                          <text x="24%" y="20%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">MALLESHWARAM</text>
                          <text x="56%" y="36%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">INDIRANAGAR</text>
                          <text x="44%" y="46%" fill="#D9FF54" fontSize="10" fontFamily="monospace" fontWeight="bold" opacity="0.9" letterSpacing="1">MG ROAD / CBD</text>
                          <text x="40%" y="68%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">KORAMANGALA</text>
                          <text x="76%" y="28%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">WHITEFIELD</text>
                          <text x="26%" y="75%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">JAYANAGAR</text>
                          <text x="52%" y="78%" fill="#52665C" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="1">HSR LAYOUT</text>
                        </svg>

                        {/* Top Overlay HUD Badge */}
                        <div className="absolute top-3 left-3 bg-[#111916]/90 border border-[#2D3F36] px-3 py-1.5 flex items-center gap-2 backdrop-blur-md z-10">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#D9FF54] animate-ping"></span>
                          <span className="text-[11px] font-mono text-[#D9FF54] uppercase tracking-wider font-bold">
                            LIVE BENGALURU TELEMETRY MAP • {filteredStations.length} HUBS ACTIVE
                          </span>
                        </div>

                        {/* Interactive Charger Pins */}
                        {filteredStations.map((st, idx) => {
                          const positions = [
                            { top: '65%', left: '42%' }, // Koramangala
                            { top: '38%', left: '55%' }, // Indiranagar
                            { top: '28%', left: '80%' }, // Whitefield
                            { top: '78%', left: '48%' }  // HSR Layout
                          ];
                          const pos = positions[idx % positions.length];
                          const isSelected = selectedStation?.id === st.id;

                          return (
                            <div
                              key={st.id}
                              style={{ top: pos.top, left: pos.left }}
                              onClick={() => {
                                setSelectedStation(st);
                                setBookingSlot(st.availableSlots?.[0] || '');
                                if (st.status === 'active') setBookingModalOpen(true);
                              }}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group transition-all duration-200 ${isSelected ? 'scale-110' : 'hover:scale-110'
                                }`}
                            >
                              <div className="flex flex-col items-center">
                                {/* Tooltip */}
                                <div className={`mb-1 px-2.5 py-1 text-[10px] font-mono font-bold whitespace-nowrap border shadow-xl transition-all ${st.status === 'active'
                                    ? 'bg-[#111916] text-[#D9FF54] border-[#D9FF54]'
                                    : 'bg-[#2A1616] text-[#FF5555] border-[#FF5555]'
                                  }`}>
                                  ⚡ {st.name.split(' ')[0]} • ₹{st.price}/kWh
                                </div>
                                {/* Pin Icon */}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-2xl transition-all ${st.status === 'active'
                                    ? 'bg-[#D9FF54] text-[#111916] border-[#111916] group-hover:bg-[#FFFFFF]'
                                    : 'bg-[#FF5555] text-[#111916] border-[#111916]'
                                  }`}>
                                  <MapPin className="w-4 h-4 fill-current" />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Station List */}
                      <div className="grid md:grid-cols-2 gap-6">
                        {filteredStations.map(st => (
                          <div key={st.id} className="bg-[#16201C] border border-[#2D3F36] p-6 space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-bold text-lg text-[#F4F6F0]">{st.name}</h3>
                                <p className="text-xs text-[#A3B3AA]">{st.address}</p>
                              </div>
                              <span className="px-2 py-0.5 bg-[#D9FF54]/10 text-[#D9FF54] border border-[#D9FF54]/30 text-xs font-mono">
                                {st.power}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#111916] p-3 border border-[#2D3F36]">
                              <div>
                                <span className="text-[#A3B3AA]">Rate: </span>
                                <span className="text-[#F4F6F0] font-bold">₹{st.price}/kWh</span>
                              </div>
                              <div>
                                <span className="text-[#A3B3AA]">Connector: </span>
                                <span className="text-[#F4F6F0]">{st.connector}</span>
                              </div>
                            </div>
                            <button
                              disabled={st.status !== 'active'}
                              onClick={() => {
                                setSelectedStation(st);
                                setBookingSlot(st.availableSlots?.[0] || '');
                                if (st.status === 'active') setBookingModalOpen(true);
                              }}
                              className={`w-full py-2.5 font-semibold text-xs transition-colors uppercase tracking-wider ${st.status === 'active'
                                  ? 'bg-[#D9FF54] text-[#111916] hover:bg-[#c8f03e]'
                                  : 'bg-[#23322B] text-[#A3B3AA] cursor-not-allowed'
                                }`}
                            >
                              {st.status === 'active' ? 'Book Charging Slot' : 'Station Offline'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'bookings' && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">MY CHARGING BOOKINGS</h2>
                      <div className="space-y-4">
                        {bookings.map(bk => (
                          <div key={bk.id} className="bg-[#16201C] border border-[#2D3F36] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-base text-[#F4F6F0]">{bk.stationName}</span>
                                <span className="px-2 py-0.5 bg-[#23322B] text-[#D9FF54] text-[10px] font-mono border border-[#2D3F36]">
                                  {bk.status}
                                </span>
                              </div>
                              <p className="text-xs text-[#A3B3AA]">Date: {bk.date} | Slot: <span className="text-[#F4F6F0] font-mono">{bk.timeSlot}</span></p>
                              <p className="text-xs text-[#A3B3AA]">Vehicle: {bk.vehicle}</p>
                              {bk.status === 'Confirmed' &&
                                !myReviews.some(r => Number(r.booking_id) === Number(bk.db_id)) && (
                                  <div className="mt-4 p-3 border border-[#2D3F36] bg-[#111916] space-y-2">
                                    <div className="text-xs font-bold text-[#D9FF54]">
                                      RATE THIS CHARGING EXPERIENCE
                                    </div>

                                    <select
                                      value={reviewDrafts[bk.id]?.rating || 5}
                                      onChange={e => setReviewDrafts(prev => ({
                                        ...prev,
                                        [bk.id]: {
                                          ...prev[bk.id],
                                          rating: Number(e.target.value)
                                        }
                                      }))}
                                      className="bg-[#16201C] border border-[#2D3F36] p-2 text-xs text-[#F4F6F0]"
                                    >
                                      <option value={5}>5 - Excellent</option>
                                      <option value={4}>4 - Very good</option>
                                      <option value={3}>3 - Good</option>
                                      <option value={2}>2 - Needs improvement</option>
                                      <option value={1}>1 - Poor</option>
                                    </select>

                                    <textarea
                                      value={reviewDrafts[bk.id]?.comment || ''}
                                      onChange={e => setReviewDrafts(prev => ({
                                        ...prev,
                                        [bk.id]: {
                                          ...prev[bk.id],
                                          comment: e.target.value
                                        }
                                      }))}
                                      placeholder="Write a review (optional)"
                                      maxLength={1000}
                                      className="w-full bg-[#16201C] border border-[#2D3F36] p-2 text-xs text-[#F4F6F0]"
                                    />

                                    <button
                                      onClick={() => handleSubmitReview(bk)}
                                      className="px-3 py-2 bg-[#D9FF54] text-[#111916] text-xs font-bold"
                                    >
                                      Submit Review
                                    </button>
                                  </div>
                                )}

                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-lg font-bold text-[#D9FF54]">₹{Number(bk.cost || 0).toFixed(2)}</span>
                              {rescheduleBookingId === bk.id ? (
                                <div className="flex items-center gap-2">
                                  <select
                                    value={rescheduleSlot}
                                    onChange={e => setRescheduleSlot(e.target.value)}
                                    className="bg-[#111916] border border-[#2D3F36] px-2 py-1 text-xs text-[#F4F6F0]"
                                  >
                                    <option value="">Select a slot...</option>
                                    {(stations.find(st => String(st.db_id) === String(bk.station_id))?.availableSlots || []).map(slot => (
                                    <option key={slot} value={slot}>{slot}</option>
                                    ))}
                                  </select>
                                  <button
                                    onClick={() => handleReschedule(bk.id)}
                                    className="px-3 py-1 bg-[#D9FF54] text-[#111916] text-xs font-bold"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setRescheduleBookingId(bk.id)}
                                  className="px-3 py-1.5 border border-[#2D3F36] text-[#F4F6F0] hover:border-[#D9FF54] hover:text-[#D9FF54] text-xs font-mono"
                                >
                                  Reschedule Slot
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'wallet' && (
                    <div className="max-w-xl space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">VOLT UPI WALLET</h2>
                      <div className="bg-[#16201C] border border-[#2D3F36] p-8 space-y-6">
                        <div>
                          <span className="text-xs font-mono text-[#A3B3AA] uppercase">Available Balance</span>
                          <div className="text-4xl font-extrabold text-[#D9FF54] mt-1">₹{driverWallet.toFixed(2)}</div>
                        </div>
                        <p className="text-xs text-[#A3B3AA]">
                          Your wallet is automatically charged per kWh after every successful community session.
                        </p>
                        <button
                          onClick={() => setTopUpModalOpen(true)}
                          className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase tracking-wider hover:bg-[#c8f03e]"
                        >
                          Top-Up via UPI +
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'vehicles' && (
                    <div className="max-w-xl space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">REGISTERED EV VEHICLE</h2>
                      <div className="bg-[#16201C] border border-[#2D3F36] p-6 space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-[#23322B] text-[#D9FF54] flex items-center justify-center font-bold text-xl">
                            🚗
                          </div>
                          <div>
                            <h3 className="font-bold text-[#F4F6F0]">Tata Nexon EV Max</h3>
                            <p className="text-xs text-[#A3B3AA] font-mono">Reg: KA-01-EQ-9921</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-4 border-t border-[#2D3F36]">
                          <div>
                            <span className="text-[#A3B3AA]">Battery Capacity:</span>
                            <div className="text-[#F4F6F0] font-bold">40.5 kWh</div>
                          </div>
                          <div>
                            <span className="text-[#A3B3AA]">Max Fast Charge:</span>
                            <div className="text-[#F4F6F0] font-bold">50 kW CCS2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* HOST DASHBOARD VIEWS */}
              {currentUser.role === 'host' && (
                <>
                  {activeTab === 'stations' && (
                    <div className="space-y-8">
                      <div className="flex justify-between items-center">
                        <div>
                          <h2 className="text-2xl font-black text-[#F4F6F0]">HOST CHARGING STATIONS</h2>
                          <p className="text-xs text-[#A3B3AA]">Manage station status & create new listings</p>
                        </div>
                      </div>

                      {/* Create Station Form */}
                      <div className="bg-[#16201C] border border-[#2D3F36] p-6 space-y-4">
                        <h3 className="text-sm font-bold text-[#D9FF54] font-mono uppercase">+ Add New Host Station</h3>
                        <form onSubmit={handleAddStation} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <input
                            type="text"
                            placeholder="Station Name"
                            value={newStation.name}
                            onChange={e => setNewStation({ ...newStation, name: e.target.value })}
                            className="bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Full Address"
                            value={newStation.address}
                            onChange={e => setNewStation({ ...newStation, address: e.target.value })}
                            className="bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] outline-none"
                          />
                          <select
                            value={newStation.power}
                            onChange={e => setNewStation({ ...newStation, power: e.target.value })}
                            className="bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] outline-none"
                          >
                            <option value="7.4 kW AC">7.4 kW Single Phase AC</option>
                            <option value="22 kW AC">22 kW Dual AC</option>
                            <option value="60 kW Fast DC">60 kW Fast DC</option>
                          </select>
                          <button type="submit" className="bg-[#D9FF54] text-[#111916] font-bold text-xs hover:bg-[#c8f03e] py-2">
                            Publish Station ↗
                          </button>
                        </form>
                      </div>

                      {/* Host Station List */}
                      <div className="grid md:grid-cols-2 gap-6">
                        {stations.map(st => (
                          <div key={st.id} className="bg-[#16201C] border border-[#2D3F36] p-6 space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-lg text-[#F4F6F0]">{st.name}</h4>
                                <p className="text-xs text-[#A3B3AA]">{st.address}</p>
                              </div>
                              <span className={`px-2 py-0.5 text-xs font-mono border ${st.status === 'active' ? 'bg-[#16201C] text-[#D9FF54] border-[#D9FF54]' : 'bg-[#2A1616] text-[#FF5555] border-[#FF5555]'
                                }`}>
                                {st.status.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-[#2D3F36]">
                              <span className="text-xs text-[#A3B3AA]">Power: {st.power}</span>
                              <button
                                onClick={() => handleToggleStationStatus(st.id)}
                                className="px-3 py-1 bg-[#23322B] text-[#F4F6F0] border border-[#2D3F36] text-xs hover:border-[#D9FF54]"
                              >
                                Toggle Active / Offline
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'requests' && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">DRIVER BOOKING REQUESTS</h2>
                      <div className="space-y-4">
                        {bookings.map(bk => (
                          <div key={bk.id} className="bg-[#16201C] border border-[#2D3F36] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                              <div className="font-bold text-[#F4F6F0]">{bk.driverName}</div>
                              <div className="text-xs text-[#A3B3AA]">Station: {bk.stationName} | Slot: {bk.timeSlot}</div>
                            </div>
                            <div className="flex items-center gap-3">
                              {bk.status === 'Pending Host Approval' ? (
                                <>
                                  <button
                                    onClick={() => handleHostApproveBooking(bk.id)}
                                    className="px-3 py-1.5 bg-[#D9FF54] text-[#111916] font-bold text-xs"
                                  >
                                    Approve Booking
                                  </button>
                                  <button
                                    onClick={() => handleHostDeclineBooking(bk.id)}
                                    className="px-3 py-1.5 bg-[#2A1616] text-[#FF5555] font-bold text-xs"
                                  >
                                    Decline
                                  </button>
                                </>
                              ) : (
                                <span className="text-xs font-mono text-[#D9FF54] bg-[#23322B] px-3 py-1">
                                  {bk.status}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'revenue' && (
                    <div className="max-w-xl space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">HOST EARNINGS & DISPATCH</h2>
                      <div className="bg-[#16201C] border border-[#2D3F36] p-8 space-y-6">
                        <div>
                          <span className="text-xs font-mono text-[#A3B3AA] uppercase">Total Earned Balance</span>
                          <div className="text-4xl font-extrabold text-[#D9FF54] mt-1">₹{hostEarnings.toFixed(2)}</div>
                        </div>
                        <button
                          onClick={() => setWithdrawModalOpen(true)}
                          className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase tracking-wider hover:bg-[#c8f03e]"
                        >
                          Withdraw to Bank UPI &gt;
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ADMIN DASHBOARD VIEWS */}
              {currentUser.role === 'admin' && (
                <>
                  {activeTab === 'users' && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">PLATFORM USER MANAGEMENT</h2>
                      <div className="border border-[#2D3F36] bg-[#16201C] p-5 space-y-4">
                        <h3 className="font-bold text-[#D9FF54]">
                          CREATE HOST ACCOUNT
                        </h3>

                        <form onSubmit={handleCreateHost} className="grid md:grid-cols-2 gap-3">
                          <input
                            required
                            placeholder="Host full name"
                            value={newHost.name}
                            onChange={e => setNewHost({...newHost, name: e.target.value})}
                            className="bg-[#111916] border border-[#2D3F36] p-3 text-sm"
                          />

                          <input
                            required
                            type="email"
                            placeholder="Host email"
                            value={newHost.email}
                            onChange={e => setNewHost({...newHost, email: e.target.value})}
                            className="bg-[#111916] border border-[#2D3F36] p-3 text-sm"
                          />

                          <input
                            required
                            minLength={8}
                            type="password"
                            placeholder="Temporary password (8+ characters)"
                            value={newHost.password}
                            onChange={e => setNewHost({...newHost, password: e.target.value})}
                            className="bg-[#111916] border border-[#2D3F36] p-3 text-sm"
                          />

                          <input
                            required
                            placeholder="Property type"
                            value={newHost.property_type}
                            onChange={e => setNewHost({...newHost, property_type: e.target.value})}
                            className="bg-[#111916] border border-[#2D3F36] p-3 text-sm"
                          />

                          <input
                            required
                            placeholder="KYC document type"
                            value={newHost.document_type}
                            onChange={e => setNewHost({...newHost, document_type: e.target.value})}
                            className="bg-[#111916] border border-[#2D3F36] p-3 text-sm"
                          />

                          <button
                            type="submit"
                            className="bg-[#D9FF54] text-[#111916] font-bold p-3 text-sm"
                          >
                            CREATE HOST & SEND FOR KYC
                          </button>
                        </form>
                      </div>
                      <div className="bg-[#16201C] border border-[#2D3F36] overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#2D3F36] bg-[#111916] text-[10px] font-mono text-[#A3B3AA] uppercase">
                              <th className="p-4">User</th>
                              <th className="p-4">Role</th>
                              <th className="p-4">Status</th>
                              <th className="p-4">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#2D3F36] text-xs font-mono">
                            {users.map(u => (
                              <tr key={u.id}>
                                <td className="p-4">
                                  <div className="font-bold text-[#F4F6F0]">{u.name}</div>
                                  <div className="text-[10px] text-[#A3B3AA]">{u.email}</div>
                                </td>
                                <td className="p-4 uppercase text-[#D9FF54]">{u.role}</td>
                                <td className="p-4">{u.status}</td>
                                <td className="p-4">
                                  <button
                                    onClick={() => handleToggleUserStatus(u.id)}
                                    className="px-2.5 py-1 bg-[#23322B] text-[#F4F6F0] hover:border-[#D9FF54] border border-[#2D3F36]"
                                  >
                                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeTab === 'kyc' && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">HOST KYC VERIFICATION QUEUE</h2>
                      <div className="space-y-4">
                        {kycRequests.map(k => (
                          <div key={k.id} className="bg-[#16201C] border border-[#2D3F36] p-6 flex justify-between items-center">
                            <div>
                              <div className="font-bold text-[#F4F6F0]">{k.hostName} ({k.email})</div>
                              <div className="text-xs text-[#A3B3AA]">Property: {k.propertyType} | Document: {k.documentType}</div>
                            </div>
                            <div className="flex gap-2">
                              {k.status === 'pending' ? (
                                <>
                                  <button
                                    onClick={() => handleApproveKYC(k.id)}
                                    className="px-3 py-1 bg-[#D9FF54] text-[#111916] text-xs font-bold"
                                  >
                                    Approve KYC
                                  </button>
                                  <button
                                    onClick={() => handleRejectKYC(k.id)}
                                    className="px-3 py-1 bg-[#2A1616] text-[#FF5555] text-xs font-bold"
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <span className="text-xs font-mono text-[#D9FF54] uppercase">{k.status}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'all-stations' && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-black text-[#F4F6F0]">ALL NETWORK STATIONS</h2>
                      <div className="grid md:grid-cols-2 gap-4">
                        {stations.map(st => (
                          <div key={st.id} className="bg-[#16201C] border border-[#2D3F36] p-4 flex justify-between items-center">
                            <div>
                              <div className="font-bold text-[#F4F6F0]">{st.name}</div>
                              <div className="text-xs text-[#A3B3AA]">Host: {st.host}</div>
                            </div>
                            <button
                              onClick={() => handleToggleStationStatus(st.id)}
                              className="px-3 py-1 bg-[#23322B] text-[#F4F6F0] text-xs border border-[#2D3F36]"
                            >
                              {st.status === 'active' ? 'Force Offline' : 'Approve & Activate'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONTEXT-AWARE AUTH MODAL (RESTRICTED ROLE TABS BASED ON TRIGGER BUTTON)   */}
      {/* ========================================================================= */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111916]/80 backdrop-blur-md">
          <div className="bg-[#16201C] border border-[#2D3F36] w-full max-w-md p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-4 right-4 text-[#A3B3AA] hover:text-[#F4F6F0]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-[#F4F6F0]">
                {authMode === "register"
                  ? "CREATE YOUR VOLTSHARE ACCOUNT"
                  : "SIGN IN TO VOLTSHARE"}
              </h3>
              <p className="text-xs text-[#A3B3AA]">Select your portal role to continue</p>
            </div>
            
            {/* Role Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-[#111916] p-1 border border-[#2D3F36]">
              {["driver", "host", "admin"].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setAuthRoleTab(role);
                    setAuthError("");
                  }}
                  className={`py-2 text-xs font-mono uppercase tracking-wider ${
                    authRoleTab === role
                      ? "bg-[#D9FF54] text-[#111916] font-bold"
                      : "text-[#A3B3AA] hover:text-[#F4F6F0]"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>


            {/* Real Login Form */}
            <form
              onSubmit={
                authMode === "register"
                  ? handleRegisterSubmit
                  : handleLoginSubmit
              }
              className="space-y-4"
            >

              {authMode === "register" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">
                    Full Name
                  </label>

                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={e => setRegisterName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0]"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  className="w-full bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] focus:border-[#D9FF54] outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">Password</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  className="w-full bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0] focus:border-[#D9FF54] outline-none"
                />
              </div>

{authMode === "register" && authRoleTab === "host" && (
  <>
    <div className="space-y-1">
      <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">
        Property Type
      </label>

      <input
        type="text"
        required
        value={registerPropertyType}
        onChange={e => setRegisterPropertyType(e.target.value)}
        placeholder="Residential / Commercial"
        className="w-full bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0]"
      />
    </div>

    <div className="space-y-1">
      <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">
        KYC Document Type
      </label>

      <input
        type="text"
        required
        value={registerDocumentType}
        onChange={e => setRegisterDocumentType(e.target.value)}
        placeholder="Aadhaar / Electricity Bill / Trade License"
        className="w-full bg-[#111916] border border-[#2D3F36] px-3 py-2 text-xs text-[#F4F6F0]"
      />
    </div>
  </>
)}

              {authError && (
                <div className="p-3 border border-red-500 bg-red-950/40 text-red-300 text-xs" role="alert">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase tracking-wider hover:bg-[#c8f03e] transition-colors disabled:opacity-50"
              >
                {loginLoading
  ? "PLEASE WAIT..."
  : authMode === "register"
    ? "CREATE ACCOUNT >"
    : `AUTHENTICATE AS ${authRoleTab.toUpperCase()} >`}
              </button>
            </form>

{authRoleTab !== "admin" && (
  <button
    type="button"
    onClick={() => {
      setAuthMode(
        authMode === "login" ? "register" : "login"
      );

      setAuthError("");
      setAuthPassword("");
    }}
    className="w-full text-center text-xs text-[#D9FF54] underline hover:text-white"
  >
    {authMode === "login"
      ? "New to VoltShare? Create an account"
      : "Already have an account? Sign in"}
  </button>
)}

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DRIVER BOOKING MODAL                                                       */}
      {/* ========================================================================= */}
      {bookingModalOpen && selectedStation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111916]/80 backdrop-blur-md">
          <div className="bg-[#16201C] border border-[#2D3F36] w-full max-w-md p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setBookingModalOpen(false)}
              className="absolute top-4 right-4 text-[#A3B3AA] hover:text-[#F4F6F0]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-[#F4F6F0]">RESERVE CHARGING SLOT</h3>
              <p className="text-xs text-[#A3B3AA]">{selectedStation.name}</p>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-[#111916] border border-[#2D3F36] space-y-1">
                <div className="text-[#A3B3AA]">Power Rating: <span className="text-[#D9FF54] font-bold">{selectedStation.power}</span></div>
                <div className="text-[#A3B3AA]">Hourly Rate: <span className="text-[#F4F6F0] font-bold">₹{selectedStation.price}/kWh</span></div>
              </div>

              <div>
                <label className="text-[10px] text-[#A3B3AA] uppercase block mb-2">Booking Date</label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={bookingDate}
                  onChange={e => setBookingDate(e.target.value)}
                  className="w-full bg-[#111916] border border-[#2D3F36] p-2 text-xs text-[#F4F6F0]"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#A3B3AA] uppercase block mb-2">Available Time Slots</label>
                <div className="grid grid-cols-2 gap-2">
                  {(selectedStation.availableSlots || []).map(slot => (
                    <button
                      key={slot}
                      onClick={() => setBookingSlot(slot)}
                      className={`p-2 text-center text-xs border transition-colors ${bookingSlot === slot ? 'bg-[#D9FF54] text-[#111916] font-bold border-[#D9FF54]' : 'bg-[#111916] text-[#F4F6F0] border-[#2D3F36]'
                        }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirmBooking}
              className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase tracking-wider hover:bg-[#c8f03e]"
            >
              Confirm & Pay ₹{selectedStation.price} from Wallet
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* UPI WALLET TOP-UP MODAL                                                   */}
      {/* ========================================================================= */}
      {topUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111916]/80 backdrop-blur-md">
          <div className="bg-[#16201C] border border-[#2D3F36] w-full max-w-sm p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setTopUpModalOpen(false)}
              className="absolute top-4 right-4 text-[#A3B3AA] hover:text-[#F4F6F0]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-[#F4F6F0]">ADD MONEY VIA UPI</h3>
            <form onSubmit={handleTopUpWallet} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">Amount (₹)</label>
                <input
                  type="number"
                  value={topUpAmount}
                  onChange={e => setTopUpAmount(e.target.value)}
                  className="w-full bg-[#111916] border border-[#2D3F36] p-3 text-lg font-mono text-[#D9FF54] outline-none"
                />
              </div>
              <button type="submit" className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase">
                Add to Volt Wallet ⚡
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HOST WITHDRAWAL MODAL                                                     */}
      {/* ========================================================================= */}
      {withdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111916]/80 backdrop-blur-md">
          <div className="bg-[#16201C] border border-[#2D3F36] w-full max-w-sm p-6 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setWithdrawModalOpen(false)}
              className="absolute top-4 right-4 text-[#A3B3AA] hover:text-[#F4F6F0]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-[#F4F6F0]">WITHDRAW HOST EARNINGS</h3>
            <form onSubmit={handleWithdrawFunds} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-[#A3B3AA] uppercase">Withdraw Amount (₹)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={e => setWithdrawAmount(e.target.value)}
                  className="w-full bg-[#111916] border border-[#2D3F36] p-3 text-lg font-mono text-[#D9FF54] outline-none"
                />
              </div>
              <button type="submit" className="w-full py-3 bg-[#D9FF54] text-[#111916] font-bold text-xs uppercase">
                Dispatch to Bank UPI ↗
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FLOATING AI ASSISTANT WIDGET (VOLTBOT)                                    */}
      {/* ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-40">
        {!aiOpen ? (
          <button
            onClick={() => setAiOpen(true)}
            className="w-12 h-12 bg-[#D9FF54] text-[#111916] rounded-full flex items-center justify-center font-extrabold shadow-2xl hover:scale-105 transition-transform"
          >
            💬
          </button>
        ) : (
          <div className="w-80 h-96 bg-[#16201C] border border-[#2D3F36] shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#2D3F36] bg-[#111916] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9FF54]"></span>
                <span className="font-bold text-xs text-[#F4F6F0] font-mono">VOLTBOT AI ASSISTANT</span>
              </div>
              <button onClick={() => setAiOpen(false)} className="text-[#A3B3AA]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {aiMessages.map((m, idx) => (
                <div key={idx} className={`text-xs p-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto bg-[#D9FF54] text-[#111916] font-medium' : 'bg-[#111916] border border-[#2D3F36] text-[#F4F6F0]'
                  }`}>
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendAiMessage} className="p-2 border-t border-[#2D3F36] bg-[#111916] flex gap-2">
              <input
                type="text"
                placeholder="Ask VoltBot..."
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                className="flex-1 bg-[#16201C] border border-[#2D3F36] px-3 py-1.5 text-xs text-[#F4F6F0] outline-none"
              />
              <button type="submit" className="px-3 bg-[#D9FF54] text-[#111916] font-bold text-xs">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}