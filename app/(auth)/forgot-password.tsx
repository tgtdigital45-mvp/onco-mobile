import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { cssInterop } from "nativewind";
import { Mail, Lock, CheckCircle2, ArrowLeft, Key } from "lucide-react-native";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Colors } from "@/constants/theme";

cssInterop(LinearGradient, { className: "style" });
cssInterop(BlurView, { className: "style" });

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { forgotPassword, resetPassword, isLoading } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSendEmail() {
    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return;
    }

    try {
      await forgotPassword(email.trim().toLowerCase());
      setStep(2);
      Alert.alert("Sucesso", "Se o e-mail estiver cadastrado, você receberá um código.");
    } catch (error: any) {
      Alert.alert("Erro", error?.response?.data?.error || "Ocorreu um erro inesperado.");
    }
  }

  async function handleResetPassword() {
    if (otp.length < 6) {
      Alert.alert("Erro", "O código deve ter 6 dígitos.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Erro", "As senhas não coincidem.");
      return;
    }

    try {
      await resetPassword(email.trim().toLowerCase(), otp, newPassword);
      Alert.alert("Sucesso", "Sua senha foi atualizada!", [
        { text: "OK", onPress: () => router.push("/(auth)/login") },
      ]);
    } catch (error: any) {
      Alert.alert("Erro", error?.response?.data?.error || "Código inválido ou expirado.");
    }
  }

  return (
    <LinearGradient
      colors={[Colors.surface, "#EBF4FF", "#F0F7FF"]}
      className="flex-1"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-6 justify-center"
        >
          {/* Header */}
          <View className="mb-10 items-center">
            <TouchableOpacity 
              onPress={() => step === 1 ? router.back() : setStep(1)}
              className="absolute left-0 top-0 p-2 rounded-full bg-white/50"
            >
              <ArrowLeft size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
            
            <View className="w-20 h-20 bg-primary/10 rounded-3xl items-center justify-center mb-4">
              {step === 1 ? (
                <Mail size={40} color={Colors.primary} />
              ) : (
                <Key size={40} color={Colors.primary} />
              )}
            </View>
            <Text className="text-3xl font-bold text-slate-800 text-center">
              {step === 1 ? "Esqueceu a senha?" : "Redefinir senha"}
            </Text>
            <Text className="text-slate-500 text-center mt-2 leading-5">
              {step === 1 
                ? "Não se preocupe! Insira seu e-mail abaixo para receber um código de recuperação."
                : `Enviamos um código de 6 dígitos para ${email}`}
            </Text>
          </View>

          {/* Form Card */}
          <BlurView intensity={20} tint="light" className="p-6 rounded-3xl border border-white/40 bg-white/20 overflow-hidden">
            {step === 1 ? (
              <View>
                <Input
                  label="Seu E-mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="exemplo@email.com"
                  className="mb-4"
                />
                
                <Button
                  label="Enviar Código"
                  onPress={handleSendEmail}
                  loading={isLoading}
                  className="mt-2"
                />
              </View>
            ) : (
              <View>
                <Input
                  label="Código de 6 dígitos"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="000 000"
                  className="mb-4"
                />
                
                <Input
                  label="Nova Senha"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  className="mb-4"
                />

                <Input
                  label="Confirmar Nova Senha"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  className="mb-6"
                />
                
                <Button
                  label="Atualizar Senha"
                  onPress={handleResetPassword}
                  loading={isLoading}
                />
              </View>
            )}
          </BlurView>

          <TouchableOpacity 
            onPress={() => router.push("/(auth)/login")}
            className="mt-8 items-center"
          >
            <Text className="text-slate-500">
              Lembrou a senha? <Text className="text-primary font-bold">Fazer Login</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
