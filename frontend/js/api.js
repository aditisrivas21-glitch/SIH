// ---- token/session helpers ----
const Auth = {
  getToken: () => localStorage.getItem("agriq_token"),
  getFarmer: () => {
    try { return JSON.parse(localStorage.getItem("agriq_farmer") || "null"); }
    catch { return null; }
  },
  setSession: (farmer, token) => {
    localStorage.setItem("agriq_token", token);
    localStorage.setItem("agriq_farmer", JSON.stringify(farmer));
  },
  clear: () => {
    localStorage.removeItem("agriq_token");
    localStorage.removeItem("agriq_farmer");
    localStorage.removeItem("agriq_booking_id");
  },
  isLoggedIn: () => !!localStorage.getItem("agriq_token"),
};

// ---- core request helper ----
async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = Auth.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${window.API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error(
      "Could not reach the AgriQ server. Check that the backend is running and API_BASE in js/config.js is correct."
    );
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    throw new Error((data && data.message) || `Request failed (${res.status})`);
  }
  return data;
}

// ---- API surface, one function per backend route ----
const Api = {
  register: (payload) => request("/register", { method: "POST", body: payload }),
  login: (payload) => request("/login", { method: "POST", body: payload }),

  getCenters: () => request("/centers"),
  createCenter: (payload) => request("/centers", { method: "POST", body: payload }),

  getSlots: (centerId, date) => request(`/slots?centerId=${centerId}&date=${date}`),

  createBooking: (slotId) => request("/bookings", { method: "POST", body: { slotId }, auth: true }),
  getBooking: (id) => request(`/bookings/${id}`),
  updateBookingStatus: (id, status) => request(`/bookings/${id}/status`, { method: "PATCH", body: { status } }),

  getCurrentQueue: (centerId) => request(`/queue/${centerId}/current`),
  advanceQueue: (centerId) => request(`/queue/${centerId}/next`, { method: "POST" }),
};

// ---- small shared helpers ----
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function statusBadgeClass(status) {
  return (
    {
      Booked: "badge booked",
      "Checked-in": "badge checkedin",
      Procured: "badge procured",
      "Payment Initiated": "badge procured",
      Paid: "badge paid",
      Cancelled: "badge cancelled",
    }[status] || "badge booked"
  );
}

function showAlert(el, message, type = "error") {
  el.textContent = message;
  el.className = `alert ${type} show`;
}
