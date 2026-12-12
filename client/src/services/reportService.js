import axios from "axios";

const API = "http://127.0.0.1:8000";

export async function getDashboardSummary() {
  const response = await axios.get(`${API}/dashboard/summary`);
  return response.data;
}

export async function getRisks() {
  const response = await axios.get(`${API}/risks`);
  return response.data;
}

export async function getAssets() {
  const response = await axios.get(`${API}/assets`);
  return response.data;
}

export async function getCompliance() {
  const response = await axios.get(`${API}/compliance`);
  return response.data;
}

export async function getSecurityEvents() {
  const response = await axios.get(`${API}/security-events`);
  return response.data;
}

export async function getAuditLogs() {
  const response = await axios.get(`${API}/audit`);
  return response.data;
}