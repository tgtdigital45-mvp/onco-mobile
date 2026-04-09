import { useEffect, useState } from "react";
import "../global.css";
import { Stack, useRouter, useSegments, useRootNavigationState } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";

export default function RootLayout() {
  const { isAuthenticated, loadFromStorage } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const [isReady, setIsReady] = useState(false);

  // Carrega o token do SecureStore na inicialização
  useEffect(() => {
    loadFromStorage().finally(() => {
      setIsReady(true);
    });
  }, []);

  // Redirecionamento automático baseado no estado de autenticação
  useEffect(() => {
    if (!isReady || !navigationState?.key) return; // Aguarda navegação e hidratação

    const inAuthGroup = segments[0] === "(auth)";

    const timeout = setTimeout(() => {
      if (!isAuthenticated && !inAuthGroup) {
        // Redireciona para login se não autenticado
        router.replace("/(auth)/login");
      } else if (isAuthenticated && inAuthGroup) {
        // Redireciona para home se já autenticado
        router.replace("/(tabs)");
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, [isAuthenticated, segments, navigationState, isReady]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false as boolean,
            animation: "none",
            gestureEnabled: false as boolean,
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false as boolean }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false as boolean }} />
          <Stack.Screen name="exame/[id]" options={{ presentation: 'modal', headerShown: false as boolean }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
