const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");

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
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) clearToken();

    const detail = data.detail || data.message || `Request failed (${response.status})`;
    throw new Error(
      typeof detail === "string" ? detail : JSON.stringify(detail)
    );
  }

  return data;
}

const json = (method, body) => ({
  method,
  body: JSON.stringify(body)
});

const idNumber = (id) => {
  if (typeof id === "number") return id;
  const parsed = Number(String(id).replace(/^(st|bk|kyc)-/, ""));
  if (!Number.isInteger(parsed)) throw new Error("Invalid record ID");
  return parsed;
};

export function loginUser(email, password, role) {
  return apiRequest("/api/auth/login", json("POST", {
    email,
    password,
    role
  })).then(data => {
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
  return apiRequest(
    `/api/stations/${idNumber(stationId)}/status`,
    json("PATCH", { status })
  );
}

export function getMyBookings() {
  return apiRequest("/api/bookings/mine");
}

export function getAdminBookings() {
  return apiRequest("/api/admin/bookings");
}

export function createBooking(booking) {
  return apiRequest("/api/bookings", json("POST", booking));
}

export function updateBookingStatus(bookingId, status) {
  return apiRequest(
    `/api/bookings/${idNumber(bookingId)}/status`,
    json("PATCH", { status })
  );
}

export function rescheduleBooking(bookingId, date, timeSlot) {
  return apiRequest(
    `/api/bookings/${idNumber(bookingId)}/reschedule`,
    json("PATCH", {
      date,
      time_slot: timeSlot
    })
  );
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
  return apiRequest(
    `/api/admin/users/${idNumber(userId)}/status`,
    json("PATCH", { status })
  );
}

export function getAdminStations() {
  return apiRequest("/api/admin/stations");
}

export function getAdminDashboard() {
  return apiRequest("/api/admin/dashboard");
}

export function getKYCRequests() {
  return apiRequest("/api/kyc");
}

export function submitKYC(data) {
  return apiRequest("/api/kyc", json("POST", data));
}

export function reviewKYC(kycId, status) {
  return apiRequest(
    `/api/kyc/${idNumber(kycId)}`,
    json("PATCH", { status })
  );
}

export function getMyReviews() {
  return apiRequest("/api/reviews/mine");
}

export function getStationReviews(stationId) {
  return apiRequest(`/api/stations/${idNumber(stationId)}/reviews`);
}

export function submitReview(bookingId, rating, comment) {
  return apiRequest(
    `/api/bookings/${idNumber(bookingId)}/reviews`,
    json("POST", { rating: Number(rating), comment })
  );
}

export function askVoltBot(message) {
  return apiRequest("/api/chat", json("POST", { message }));
}

export function getArrayResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.stations)) return data.stations;
  if (Array.isArray(data?.bookings)) return data.bookings;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export function registerUser(data) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data)
  }).then(result => {
    if (!result.access_token) {
      throw new Error("Registration did not return an access token");
    }

    saveToken(result.access_token);
    return result;
  });
}

export function createAdminHost(data) {
  return apiRequest("/api/admin/hosts", {
    method: "POST",
    body: JSON.stringify(data)
  });
}