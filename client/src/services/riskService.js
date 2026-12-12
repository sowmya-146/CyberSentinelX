
const API_URL = "http://127.0.0.1:8000";

function getHeaders(json = false) {
  const token = localStorage.getItem("token");

  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(response) {
  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const data = await response.json();
      message = data.detail || data.message || message;
    } catch {
      // Keep the fallback error message.
    }

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  return response.json();
}

export async function getRisks() {
  const response = await fetch(`${API_URL}/risks/`, {
    headers: getHeaders(),
  });

  return handleResponse(response);
}

export async function createRisk(risk) {
  const response = await fetch(`${API_URL}/risks/`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify(risk),
  });

  return handleResponse(response);
}

export async function updateRisk(id, risk) {
  const response = await fetch(`${API_URL}/risks/${id}`, {
    method: "PUT",
    headers: getHeaders(true),
    body: JSON.stringify(risk),
  });

  return handleResponse(response);
}

export async function deleteRisk(id) {
  const response = await fetch(`${API_URL}/risks/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  return handleResponse(response);
}
