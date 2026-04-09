import axios from "axios";
import * as SecureStore from "expo-secure-store";

// URL base da API — troca pelo domínio Railway em produção
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de REQUEST — anexa o token JWT automaticamente
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de RESPONSE — trata erros de forma centralizada
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const serverData = error.response?.data;
    const url = error.config?.url;
    const method = error.config?.method?.toUpperCase();

    // Log detalhado para debug — sem isso, 500 é completamente opaco
    console.error(
      `[API Error] ${method} ${url} → ${status}`,
      JSON.stringify(serverData, null, 2)
    );

    if (status === 401) {
      // Token expirado ou inválido — limpa o storage
      await SecureStore.deleteItemAsync("auth_token");
      await SecureStore.deleteItemAsync("auth_user");
    }

    // Attach server message to the error for upstream consumers
    if (serverData?.message || serverData?.error) {
      error.serverMessage = serverData.message || serverData.error;
    }

    return Promise.reject(error);
  }
);
