import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { cssInterop } from "react-native-css-interop";
import { Sparkles, LogIn } from "lucide-react-native";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Colors } from "@/constants/theme";

if (LinearGradient) cssInterop(LinearGradient, { className: "style" });
if (BlurView) cssInterop(BlurView, { className: "style" });

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  function validate(): boolean {
    const newErrors: typeof errors = {};

    if (!email.trim()) {
      newErrors.email = "O e-mail é obrigatório.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "E-mail inválido.";
    }

    if (!password) {
      newErrors.password = "A senha é obrigatória.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;

    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err: any) {
      const message =
        err?.response?.data?.error ?? "Erro ao conectar. Verifique sua conexão.";
      setErrors({ general: message });
    }
  }

  return (
    <LinearGradient
      colors={[Colors.surface, "#EBF4FF", "#F0F7FF"]}
      className="flex-1"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          contentContainerClassName="justify-center"
          keyboardShouldPersistTaps="handled"
          className="px-6"
        >
          {/* Header Section */}
          <View className="items-center mb-10">
            <View className="w-20 h-20 bg-primary/10 rounded-3xl items-center justify-center mb-4">
              <Sparkles size={40} color={Colors.primary} />
            </View>
            <Text className="text-4xl font-bold text-slate-800 tracking-tight">Onco</Text>
            <Text className="text-slate-500 italic mt-1 font-medium">Um dia de cada vez</Text>
          </View>

          {/* Form Section */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-slate-800 mb-2">Bem-vindo(a) 👋</Text>
            <Text className="text-slate-500 mb-6 font-medium">Faça login para continuar cuidando de você.</Text>

            <BlurView intensity={20} tint="light" className="p-6 rounded-3xl border border-white/40 bg-white/20 overflow-hidden">
              {errors.general && (
                <View className="bg-red-50 p-4 rounded-xl mb-4 border-l-4 border-red-500">
                  <Text className="text-red-700 text-sm font-semibold">{errors.general}</Text>
                </View>
              )}

              <Input
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                error={errors.email}
                placeholder="seu@email.com"
                className="mb-4"
              />

              <Input
                label="Senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                secureToggle
                autoComplete="password"
                error={errors.password}
                placeholder="Sua senha"
                className="mb-2"
              />

              <TouchableOpacity 
                onPress={() => router.push("/(auth)/forgot-password")}
                className="self-end mb-6"
              >
                <Text className="text-primary text-sm font-bold">Esqueceu a senha?</Text>
              </TouchableOpacity>

              <Button
                label="Entrar"
                onPress={handleLogin}
                loading={isLoading}
                icon={<LogIn size={20} color="white" />}
              />
            </BlurView>
          </View>

          {/* Footer Section */}
          <View className="flex-row justify-center items-center mt-4 mb-4">
            <Text className="text-slate-500 font-medium">Ainda não tem conta? </Text>
            <Link href="/(auth)/register">
              <Text className="text-primary font-extrabold">Crie agora</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
