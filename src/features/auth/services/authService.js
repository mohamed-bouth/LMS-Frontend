import api from "../../../services/api";

export async function login(body) {
  const response = await api.post('/api/auth/login', body);
  return response.data
}

export async function register(body) {
  const response = await api.post('/api/auth/register', body);
  return response.data
}
