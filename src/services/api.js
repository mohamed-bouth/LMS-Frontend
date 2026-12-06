import axios from "axios";
import { selectToken } from "../features/auth/store/authSlice.js";
import { store } from "../store.js";
import errorHandling from "./errorHandling";

const api = axios.create({ baseURL: import.meta.env.VITE_BASE_URL });

api.interceptors.request.use((config) => {
  const token = selectToken(store.getState());

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => errorHandling(error),
);

export default api;
