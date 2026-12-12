const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

export async function getRiskSeverity() {
  const response = await fetch(`${API_URL}/risks/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch risks");
  }

  return await response.json();
}

export async function getComplianceData() {
  const response = await fetch(`${API_URL}/compliance/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch compliance");
  }

  return await response.json();
}

export async function getSecurityEvents() {
  const response = await fetch(`${API_URL}/security-events/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch events");
  }

  return await response.json();
}