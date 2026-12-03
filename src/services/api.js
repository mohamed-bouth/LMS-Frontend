import axios from "axios";
import errorHandling from "./errorHandling";

const baseUrl = import.meta.env.VITE_BASE_URL;

const api = axios.create({ baseURL: baseUrl });

api.interceptors.request.use(
  async (config) => {
    try {
      const json = sessionStorage.getItem("lms-session");
      const data = JSON.parse(json);
      if (data?.token) {
        config.headers.Authorization = `Bearer ${data.token}`;
      }
      return config;
    } catch (error) {
      return Promise.reject(error);

    }
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
      errorHandling(error)
  },
);

export default api;
