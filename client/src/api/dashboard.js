const API_URL = "http://127.0.0.1:8000";

export async function getDashboardSummary() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/dashboard/summary`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load dashboard");
  }

  return await response.json();
}