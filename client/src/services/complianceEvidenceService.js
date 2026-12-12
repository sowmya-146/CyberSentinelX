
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
    throw new Error(error.detail || "Evidence request failed");
  }

  return response.json();
}

export async function getEvidence(controlId) {
  const query = controlId ? `?control_id=${controlId}` : "";

  return handleResponse(
    await fetch(`${API_URL}/compliance/evidence/${query}`, {
      headers: headers(),
    })
  );
}

export async function createEvidence(data) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/evidence/`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify(data),
    })
  );
}

export async function updateEvidence(id, data) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/evidence/${id}`, {
      method: "PUT",
      headers: headers(true),
      body: JSON.stringify(data),
    })
  );
}

export async function deleteEvidence(id) {
  return handleResponse(
    await fetch(`${API_URL}/compliance/evidence/${id}`, {
      method: "DELETE",
      headers: headers(),
    })
  );
}
