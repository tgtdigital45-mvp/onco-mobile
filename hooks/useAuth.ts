import { useAuthStore } from "@/stores/authStore";

/**
 * Hook conveniente para aceder ao estado de autenticação e ações.
 * Evita importar o store diretamente nas telas.
 */
export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    loadFromStorage,
    forgotPassword,
    resetPassword,
  } = useAuthStore();

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    loadFromStorage,
    forgotPassword,
    resetPassword,
  };
}
