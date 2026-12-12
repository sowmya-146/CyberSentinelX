import axios from "axios";

const API = "http://127.0.0.1:8000/wazuh";

export async function getWazuhAlerts() {
  const response = await axios.get(`${API}/alerts`);
  return response.data;
}

export async function updateWazuhAlertStatus(id, status) {
  const res = await axios.put(
    `${API}/alert/${id}/status`,
    null,
    {
      params: {
        status: status,
      },
    }
  );

  return res.data;
}

export async function updateWazuhAlertNotes(id, notes) {
  const res = await axios.put(
    `${API}/alert/${id}/notes`,
    {
      notes: String(notes ?? ""),
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return res.data;
}

export async function updateWazuhAlert(id, data) {
  const response = await axios.put(
    `${API}/alert/${id}`,
    data
  );

  return response.data;
}

export async function updateWazuhAlertAssignment(
  id,
  assignedTo
) {
  const res = await axios.put(
    `${API}/alert/${id}/assign`,
    null,
    {
      params: {
        assigned_to: assignedTo,
      },
    }
  );

  return res.data;
}

export async function assignWazuhAlert(id, assignedTo) {
  const response = await axios.put(
    `${API}/alert/${id}/assign`,
    null,
    {
      params: {
        assigned_to: assignedTo,
      },
    }
  );

  return response.data;
}

export async function getWazuhInvestigationHistory(alertId) {
  const res = await axios.get(
    `${API}/alert/${alertId}/history`
  );

  return res.data;
}