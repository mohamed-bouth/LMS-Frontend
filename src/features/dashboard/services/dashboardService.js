import api from "../../../services/api.js";

export async function getDashboardStatistics(role) {
  const endpoint = role?.toLowerCase() === "admin"
    ? "/api/admin/statistics"
    : "/api/trainer/statistics";
  const response = await api.get(endpoint);

  return response.data.data?.statistics || response.data.data;
}
