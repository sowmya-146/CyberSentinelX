
const API_URL = "http://127.0.0.1:8000";

function headers(json = false) {
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Compliance control request failed");
  }

  return response.json();
}

export async function getControls(complianceId) {
  const query = complianceId
    ? `?compliance_id=${complianceId}`
    : "";

  return handleResponse(
    await fetch(`${API_URL}/compliance/controls/${query}`, {
      headers: headers(),
    })
  );
}

export async function createControl(data) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/controls/`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify(data),
    })
  );
}

export async function updateControl(id, data) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/controls/${id}`, {
      method: "PUT",
      headers: headers(true),
      body: JSON.stringify(data),
    })
  );
}

export async function deleteControl(id) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/controls/${id}`, {
      method: "DELETE",
      headers: headers(),
    })
  );
}
