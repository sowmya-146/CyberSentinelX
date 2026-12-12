const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

export async function getCompliance() {
  const response = await fetch(`${API_URL}/compliance/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch compliance");
  }

  return await response.json();
}

export async function createCompliance(item) {
  const response = await fetch(`${API_URL}/compliance/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(item)
  });

  if (!response.ok) {
    throw new Error("Failed to create compliance");
  }

  return await response.json();
}

export async function updateCompliance(id, item) {
  const response = await fetch(`${API_URL}/compliance/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(item)
  });

  if (!response.ok) {
    throw new Error("Failed to update compliance");
  }

  return await response.json();
}

export async function deleteCompliance(id) {
  const response = await fetch(`${API_URL}/compliance/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to delete compliance");
  }

  return await response.json();
}