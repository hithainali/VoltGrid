
const API_BASE_URL = "http://localhost:8080/api";

async function request(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  getVehicles: () => request("/vehicles"),
  getInventory: () => request("/inventory"),
  getOrders: () => request("/orders"),
  getDeliveryOrders: () => request("/delivery-orders"),
  getMaintenance: () => request("/maintenance"),

  getEnergyAnalytics: (days = 7) =>
    request(`/energy/sessions/analytics?days=${days}`),
};
