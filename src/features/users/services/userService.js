import api from "../../../services/api.js";

export async function getAdminUsers() {
  const response = await api.get("/api/admin/users");
  return response.data.data.users || [];
}

export async function createAdminUser(user) {
  const response = await api.post("/api/admin/users", user);
  return response.data.data.user;
}

export async function updateAdminUser(userId, changes) {
  const response = await api.patch(`/api/admin/users/${userId}`, changes);
  return response.data.data.user;
}
