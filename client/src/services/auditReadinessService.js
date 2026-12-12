
const API_URL = "http://127.0.0.1:8000";

function headers() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Audit readiness request failed");
  }

  return response.json();
}

export async function getAuditReadiness() {
  return handleResponse(
    await fetch(`${API_URL}/compliance/audit-readiness/`, {
      headers: headers(),
    })
  );
}

export async function updateAuditReadiness(data) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/audit-readiness/`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(data),
    })
  );
}
