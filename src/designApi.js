const API_BASE_URL = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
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

export function fetchInvitationDesigns(signal, category) {
  const query =
    category && category !== "all"
      ? `?category=${encodeURIComponent(category)}`
      : "";
  return request(`/api/designs${query}`, { signal });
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

export function fetchUserPurchases(email, signal) {
  return request(`/api/purchases?email=${encodeURIComponent(email)}`, {
    signal,
  });
}

export function confirmTemplatePurchase(purchasePayload) {
  return request("/api/purchases/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(purchasePayload),
  });
}
