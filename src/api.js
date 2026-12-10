
const API_BASE_URL = "http://127.0.0.1:8000";

export function getToken() {
  return localStorage.getItem("voltshare_token");
}

export function saveToken(token) {
  localStorage.setItem("voltshare_token", token);
}

export function clearToken() {
  localStorage.removeItem("voltshare_token");
}

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) clearToken();
    const detail = data.detail || data.message;
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail || `Request failed (${response.status})`));
  }

  return data;
}

const json = (method, body) => ({
  method,
  body: JSON.stringify(body),
});

export function loginUser(email, password, role) {
  return apiRequest("/api/auth/login", {
    ...json("POST", { email, password, role }),
  }).then(data => {
    if (!data.access_token) throw new Error("Missing access token");
    saveToken(data.access_token);
    return data;
  });
}

export function getCurrentUser() {
  return apiRequest("/api/auth/me");
}

export function getStations() {
  return apiRequest("/api/stations");
}

export function getMyStations() {
  return apiRequest("/api/stations/mine");
}

export function createStation(station) {
  return apiRequest("/api/stations", json("POST", station));
}

export function updateStationStatus(stationId, status) {
  return apiRequest(`/api/stations/${stationId}/status`, {
    method: "PATCH",
  });
}

export function getMyBookings() {
  return apiRequest("/api/bookings/mine");
}

export function createBooking(booking) {
  return apiRequest("/api/bookings", json("POST", booking));
}

export function updateBookingStatus(bookingId, status) {
  const params = new URLSearchParams({ status });
  return apiRequest(`/api/bookings/${bookingId}/status?${params}`, {
    method: "PATCH",
  });
}

export function rescheduleBooking(bookingId, date, timeSlot) {
  const params = new URLSearchParams({
    date,
    time_slot: timeSlot,
  });

  return apiRequest(`/api/bookings/${bookingId}/reschedule?${params}`, {
    method: "PATCH",
  });
}

export function getWallet() {
  return apiRequest("/api/wallet");
}

export function topUpWallet(amount) {
  return apiRequest("/api/wallet/topup", json("POST", { amount }));
}

export function withdrawWallet(amount) {
  return apiRequest("/api/wallet/withdraw", json("POST", { amount }));
}

export function getHostEarnings() {
  return apiRequest("/api/host/earnings");
}

export function getAdminUsers() {
  return apiRequest("/api/admin/users");
}

export function updateAdminUserStatus(userId, status) {
  return apiRequest(`/api/admin/users/${userId}/status?status=${encodeURIComponent(status)}`, {
    method: "PATCH",
  });
}

export function getAdminStations() {
  return apiRequest("/api/admin/stations");
}

export function getKYCRequests() {
  return apiRequest("/api/kyc");
}

export function reviewKYC(kycId, status) {
  return apiRequest(`/api/kyc/${kycId}?status=${encodeURIComponent(status)}`, {
    method: "PATCH",
  });
}

export function getArrayResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.stations)) return data.stations;
  if (Array.isArray(data?.bookings)) return data.bookings;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export function askVoltBot(message) {
  return apiRequest("/api/chat", json("POST", { message }));
}
