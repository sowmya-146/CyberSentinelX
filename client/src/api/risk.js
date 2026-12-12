const API_URL = "http://127.0.0.1:8000";

export async function getRisks() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/risks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch risks");
  }

  return await response.json();
}