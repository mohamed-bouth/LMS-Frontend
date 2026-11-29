import api from "../../../services/api";
export async function getCurrentProfile(token) {

  const response = await api.get("/api/profiles/me", {headers: {Authorization: `Bearer ${token}`}});

  return response.data.data.user;
}
