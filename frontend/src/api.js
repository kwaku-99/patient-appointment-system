const API_BASE_URL = "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Request failed.");
  }

  return data;
}

export function getStats() {
  return request("/stats");
}

export function getDoctors() {
  return request("/doctors");
}

export function getPatients() {
  return request("/patients");
}

export function createPatient(patient) {
  return request("/patients", {
    method: "POST",
    body: JSON.stringify(patient)
  });
}

export function getAppointments(search = "") {
  const params = new URLSearchParams();
  if (search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString();
  return request(`/appointments${query ? `?${query}` : ""}`);
}

export function createAppointment(appointment) {
  return request("/appointments", {
    method: "POST",
    body: JSON.stringify(appointment)
  });
}

export function updateAppointmentStatus(id, status) {
  return request(`/appointments/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}
