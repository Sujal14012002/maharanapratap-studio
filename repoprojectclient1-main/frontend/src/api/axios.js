import axios from "axios";


const baseURL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

export const TOKEN_KEY = "mps_admin_token";

const api = axios.create({ baseURL });

// Attach the admin token (if logged in) to every request
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    /* storage unavailable */
  }
  return config;
});

// Token expired / invalid -> log the admin out everywhere
api.interceptors.response.use(
  (res) => res,
  (err) => {
    try {
      if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
        localStorage.removeItem(TOKEN_KEY);
        window.dispatchEvent(new Event("mps:logout"));
      }
    } catch (e) {
      /* ignore */
    }
    return Promise.reject(err);
  }
);

export default api;
