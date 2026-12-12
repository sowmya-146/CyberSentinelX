const API_URL = "http://127.0.0.1:8000/risk-intelligence";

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
      // Keep the fallback message.
    }

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  return response.json();
}

export async function getMonitoringSummary() {
  const response = await fetch(`${API_URL}/summary`, {
    headers: getHeaders(),
  });
  return handleResponse(response);
}

export async function getAlertsForLinking(limit = 200) {
  const response = await fetch(`${API_URL}/alerts?limit=${limit}`, {
    headers: getHeaders(),
  });
  return handleResponse(response);
}

export async function getLinkedAlerts(riskId) {
  const response = await fetch(`${API_URL}/risks/${riskId}/alerts`, {
    headers: getHeaders(),
  });
  return handleResponse(response);
}

export async function linkAlert(riskId, wazuhAlertId, notes = "") {
  const response = await fetch(`${API_URL}/risks/${riskId}/alerts`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify({
      wazuh_alert_id: wazuhAlertId,
      notes: notes.trim() || null,
    }),
  });
  return handleResponse(response);
}

export async function unlinkAlert(riskId, wazuhAlertId) {
  const response = await fetch(
    `${API_URL}/risks/${riskId}/alerts/${wazuhAlertId}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    }
  );
  return handleResponse(response);
}

export async function getSuggestions(minLevel = 6) {
  const response = await fetch(
    `${API_URL}/suggestions?min_level=${minLevel}`,
    { headers: getHeaders() }
  );
  return handleResponse(response);
}

export async function approveSuggestion(payload) {
  const response = await fetch(`${API_URL}/suggestions/approve`, {
    method: "POST",
    headers: getHeaders(true),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}