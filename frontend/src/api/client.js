import axios from "axios";
import { BASE_URL } from "../constants";

const baseURL = String(import.meta.env.VITE_API_URL || BASE_URL).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
