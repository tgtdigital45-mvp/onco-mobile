import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { api } from "@/services/api";

// Tipos de câncer (espelhados do backend)
export type CancerType =
  | "BREAST"
  | "PROSTATE"
  | "LUNG"
  | "COLORECTAL"
  | "STOMACH"
  | "HEMATOLOGICAL"
  | "MELANOMA"
  | "OTHER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  cancerType: CancerType | null;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    cancerType: CancerType
  ) => Promise<void>;
  logout: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,

  loadFromStorage: async () => {
    const token = await SecureStore.getItemAsync("auth_token");
    const userJson = await SecureStore.getItemAsync("auth_user");

    if (token && userJson) {
      const user: AuthUser = JSON.parse(userJson);
      set({ token, user, isAuthenticated: true });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/api/auth/login", { email, password });
      const { token, user } = data;

      await SecureStore.setItemAsync("auth_token", token);
      await SecureStore.setItemAsync("auth_user", JSON.stringify(user));

      set({ token, user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (name, email, password, cancerType) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/api/auth/register", {
        name,
        email,
        password,
        cancerType,
      });
      const { token, user } = data;

      await SecureStore.setItemAsync("auth_token", token);
      await SecureStore.setItemAsync("auth_user", JSON.stringify(user));

      set({ token, user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("auth_user");
    set({ token: null, user: null, isAuthenticated: false });
  },

  forgotPassword: async (email: string) => {
    set({ isLoading: true });
    try {
      await api.post("/api/auth/forgot-password", { email });
    } finally {
      set({ isLoading: false });
    }
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    set({ isLoading: true });
    try {
      await api.post("/api/auth/reset-password", { email, otp, newPassword });
    } finally {
      set({ isLoading: false });
    }
  },
}));
