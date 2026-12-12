const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

export async function getAssets() {
  const response = await fetch(`${API_URL}/assets/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch assets");
  }

  return await response.json();
}

export async function createAsset(asset) {
  const response = await fetch(`${API_URL}/assets/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(asset)
  });

  if (!response.ok) {
    throw new Error("Failed to create asset");
  }

  return await response.json();
}

export async function updateAsset(id, asset) {
  const response = await fetch(`${API_URL}/assets/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(asset)
  });

  if (!response.ok) {
    throw new Error("Failed to update asset");
  }

  return await response.json();
}

export async function deleteAsset(id) {
  const response = await fetch(`${API_URL}/assets/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to delete asset");
  }

  return await response.json();
}