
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
        "Content-Type": "application/json",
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

        const errorDetail = data.detail || data.message;

        const errorMessage =
            typeof errorDetail === "string"
                ? errorDetail
                : errorDetail
                    ? JSON.stringify(errorDetail)
                    : `Request failed (${response.status})`;

        throw new Error(errorMessage);
    }
    return data;
}

export async function loginUser(email, password, role) {
    const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, role }),
    });

    if (!data.access_token) {
        throw new Error("Login response did not contain an access token.");
    }

    saveToken(data.access_token);
    return data;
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
    return apiRequest("/api/stations", {
        method: "POST",
        body: JSON.stringify(station),
    });
}

export function updateStationStatus(stationId, status) {
    return apiRequest(`/api/stations/${stationId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
}

export function getMyBookings() {
    return apiRequest("/api/bookings/mine");
}

export function createBooking(booking) {
    return apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify(booking),
    });
}

export function updateBookingStatus(bookingId, status) {
    return apiRequest(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
}

export function rescheduleBooking(bookingId, date, timeSlot) {
    const params = new URLSearchParams({
        date: date,
        time_slot: timeSlot,
    });

    return apiRequest(
        `/api/bookings/${bookingId}/reschedule?${params.toString()}`,
        {
            method: "PATCH",
            body: JSON.stringify({
                date,
                time_slot: timeSlot,
            }),
        }
    );
}

export function getWallet() {
    return apiRequest("/api/wallet");
}

export function topUpWallet(amount) {
    return apiRequest("/api/wallet/topup", {
        method: "POST",
        body: JSON.stringify({ amount }),
    });
}

export function withdrawWallet(amount) {
    return apiRequest("/api/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({ amount }),
    });
}

export function getHostEarnings() {
    return apiRequest("/api/host/earnings");
}

export function getArrayResponse(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.stations)) return data.stations;
    if (Array.isArray(data?.bookings)) return data.bookings;
    if (Array.isArray(data?.data)) return data.data;

    return [];
}
