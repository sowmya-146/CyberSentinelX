const API_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("token");
}

export async function getDashboardAnalytics() {
  const response = await fetch(`${API_URL}/dashboard/analytics`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }

  return await response.json();
}