const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

export async function getEvents() {
  const response = await fetch(`${API_URL}/security-events/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch events");
  }

  return await response.json();
}

export async function createEvent(event) {
  const response = await fetch(`${API_URL}/security-events/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    throw new Error("Failed to create event");
  }

  return await response.json();
}

export async function updateEvent(id, event) {
  const response = await fetch(`${API_URL}/security-events/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    throw new Error("Failed to update event");
  }

  return await response.json();
}

export async function deleteEvent(id) {
  const response = await fetch(`${API_URL}/security-events/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to delete event");
  }

  return await response.json();
}