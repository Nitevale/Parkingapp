const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const firstErrorKey = body?.errors ? Object.keys(body.errors)[0] : null;
    const message =
      body?.message ??
      (firstErrorKey ? body.errors[firstErrorKey]?.[0] : null) ??
      "Request failed.";

    throw new Error(message);
  }

  return body;
}

export function getDashboard() {
  return request("/dashboard");
}

function buildQueryString(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  return params.toString();
}

export function getSlots(filters = {}) {
  const query = buildQueryString(filters);

  return request(`/parking-slots${query ? `?${query}` : ""}`);
}

export function getRecommendation(vehicleSize) {
  const params = new URLSearchParams({ vehicle_size: vehicleSize });

  return request(`/parking-slots/recommendation?${params.toString()}`);
}

export function createParkingSession(payload) {
  return request("/parking-sessions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getParkingSessions(filters = {}) {
  const query = buildQueryString(filters);

  return request(`/parking-sessions${query ? `?${query}` : ""}`);
}

export function getActiveSessions(filters = {}) {
  const query = buildQueryString(filters);

  return request(`/parking-sessions/active${query ? `?${query}` : ""}`);
}

export function completeParkingSession(sessionId) {
  return request(`/parking-sessions/${sessionId}/complete`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}
