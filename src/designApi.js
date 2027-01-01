







const API_BASE_URL = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

const AUTH_TOKEN_KEY = "noel_co_auth_token_v1";

export function getAuthToken() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "Could not reach the invitation API. Start it with npm run dev:api.",
    );
  }

  if (response.status === 204) return null;

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error("The invitation API returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      body.error || `Invitation API request failed (${response.status}).`,
    );
  }

  return body;
}

/* --- Auth & Creator Onboarding --- */
export async function registerUser(payload) {
  const data = await request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export async function resendRegistrationCodes(pendingId) {
  return request("/api/auth/register/resend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pendingId }),
  });
}

export async function verifyRegistrationCodes(payload) {
  const data = await request("/api/auth/register/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export function verifyRegistrationEmailOtp(payload) {
  return request("/api/auth/register/email/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload) {
  const data = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export function fetchCurrentUser(signal) {
  return request("/api/auth/me", { signal });
}

export async function completeUserPhone(phone) {
  const data = await request("/api/auth/complete-phone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export function fetchGoogleAuthStatus(signal) {
  return request("/api/auth/google/status", { signal });
}

export function fetchOtpStatus(signal) {
  return request("/api/auth/otp/status", { signal });
}

export function requestOtpCode(payload) {
  return request("/api/auth/otp/request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function verifyOtpCode(payload) {
  const data = await request("/api/auth/otp/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export function getGoogleOAuthStartUrl({ wantsCreator = false, phone = "" } = {}) {
  const params = new URLSearchParams();
  if (typeof window !== "undefined") {
    params.set("redirectOrigin", window.location.origin);
  }
  if (wantsCreator) {
    params.set("wantsCreator", "1");
  }
  if (phone && String(phone).trim()) {
    params.set("phone", String(phone).trim());
  }
  return `${API_BASE_URL}/api/auth/google?${params.toString()}`;
}

export async function applyAsCreator(payload) {
  const data = await request("/api/creator/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (data?.token) setAuthToken(data.token);
  return data;
}

export function logoutUserSession() {
  setAuthToken("");
}

/* --- Designs & Protected Original Content --- */
export function fetchInvitationDesigns(signal, category) {
  const query =
    category && category !== "all"
      ? `?category=${encodeURIComponent(category)}`
      : "";
  return request(`/api/designs${query}`, { signal });
}

export function fetchMySubmittedDesigns(signal) {
  return request("/api/designs/mine", { signal });
}

export function fetchOriginalDesignAsset(slotId) {
  return request(`/api/designs/${encodeURIComponent(slotId)}/original`);
}

export function createInvitationDesign(design) {
  return request("/api/designs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(design),
  });
}

export function seedInvitationDesigns(designs) {
  return request("/api/designs/seed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ designs }),
  });
}

export function saveInvitationDesign(slotId, design) {
  return request(`/api/designs/${encodeURIComponent(slotId)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(design),
  });
}

export function deleteInvitationDesign(slotId) {
  return request(`/api/designs/${encodeURIComponent(slotId)}`, {
    method: "DELETE",
  });
}

export function reportDesign(slotId, reason) {
  return request(`/api/designs/${encodeURIComponent(slotId)}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });
}

/* --- Cloudinary Direct Media Upload Signature --- */
export function fetchCloudinaryStatus(signal) {
  return request("/api/media/cloudinary/status", { signal });
}

export function requestCloudinarySignature({ category = "general", resourceType = "image" } = {}) {
  return request("/api/media/cloudinary/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category, resourceType }),
  });
}

/* --- Purchases --- */
export function fetchUserPurchases(email, signal) {
  const query = email ? `?email=${encodeURIComponent(email)}` : "";
  return request(`/api/purchases${query}`, { signal });
}

export function confirmTemplatePurchase(purchasePayload) {
  return request("/api/purchases/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(purchasePayload),
  });
}

/* --- Admin Controls --- */
export function fetchAdminOverview(signal) {
  return request("/api/admin/overview", { signal });
}

export function fetchAdminDesigns(status = "", signal) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request(`/api/admin/designs${query}`, { signal });
}

export function moderateAdminDesign(slotId, status, moderationNote = "") {
  return request(`/api/admin/designs/${encodeURIComponent(slotId)}/moderate`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, moderationNote }),
  });
}

export function fetchAdminUsers(signal) {
  return request("/api/admin/users", { signal });
}

export function updateAdminUser(email, updates) {
  return request(`/api/admin/users/${encodeURIComponent(email)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
}

export function fetchAdminReports(signal) {
  return request("/api/admin/reports", { signal });
}

export function resolveAdminReport(reportId, status) {
  return request(`/api/admin/reports/${encodeURIComponent(reportId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}
