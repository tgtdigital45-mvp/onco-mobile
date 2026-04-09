import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { cssInterop } from "nativewind";
import { UserPlus, ChevronRight, Check } from "lucide-react-native";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Colors } from "@/constants/theme";
import type { CancerType } from "@/stores/authStore";

cssInterop(LinearGradient, { className: "style" });
cssInterop(BlurView, { className: "style" });

const DIAGNOSIS_MAP: { [key: string]: CancerType } = {
  "Câncer de Mama": "BREAST",
  "Câncer de Próstata": "PROSTATE",
  "Câncer de Pulmão": "LUNG",
  "Câncer de Cólon": "COLORECTAL",
  "Outro": "OTHER",
};

const DIAGNOSES = Object.keys(DIAGNOSIS_MAP);

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  function validateStep1() {
    const newErrors: any = {};
    if (!name.trim()) newErrors.name = "Nome é obrigatório.";
    if (!email.trim() || !email.includes("@")) newErrors.email = "E-mail inválido.";
    if (password.length < 6) newErrors.password = "Mínimo 6 caracteres.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleRegister() {
    if (!diagnosis) {
      setErrors({ diagnosis: "Selecione um diagnóstico." });
      return;
    }

    try {
      const cancerType = DIAGNOSIS_MAP[diagnosis];
      await register(name, email.toLowerCase(), password, cancerType);
    } catch (err: any) {
      const message =
        err?.response?.data?.error ?? "Erro ao criar conta. Verifique os dados.";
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
          keyboardShouldPersistTaps="handled"
          className="px-6 py-12"
        >
          {/* Progress Indicator */}
          <View className="flex-row justify-center mb-8 gap-2">
            <View className={`h-2 w-12 rounded-full ${step === 1 ? "bg-primary" : "bg-primary/30"}`} />
            <View className={`h-2 w-12 rounded-full ${step === 2 ? "bg-primary" : "bg-primary/30"}`} />
          </View>

          {/* Header */}
          <View className="mb-10">
            <Text className="text-3xl font-bold text-slate-800">
              {step === 1 ? "Comece sua jornada" : "Só mais um detalhe"}
            </Text>
            <Text className="text-slate-500 mt-2 font-medium">
              {step === 1 
                ? "Crie sua conta para personalizar seu acompanhamento." 
                : "Selecione seu diagnóstico para conteúdos específicos."}
            </Text>
          </View>

          <BlurView intensity={20} tint="light" className="p-6 rounded-3xl border border-white/40 bg-white/20 overflow-hidden">
            {errors.general && (
              <View className="bg-red-50 p-4 rounded-xl mb-4 border-l-4 border-red-500">
                <Text className="text-red-700 text-sm font-semibold">{errors.general}</Text>
              </View>
            )}

            {step === 1 ? (
              <View>
                <Input
                  label="Nome Completo"
                  value={name}
                  onChangeText={setName}
                  error={errors.name}
                  placeholder="Como quer ser chamado(a)?"
                  className="mb-4"
                />
                <Input
                  label="E-mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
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
                  error={errors.password}
                  placeholder="Mínimo 6 caracteres"
                  className="mb-6"
                />
                <Button
                  label="Próximo Passo"
                  onPress={() => validateStep1() && setStep(2)}
                  icon={<ChevronRight size={20} color="white" />}
                />
              </View>
            ) : (
              <View>
                <Text className="text-sm font-bold text-slate-700 mb-4 px-1">Diagnóstico Principal</Text>
                
                {DIAGNOSES.map((item) => (
                  <TouchableOpacity
                    key={item}
                    onPress={() => {
                      setDiagnosis(item);
                      setErrors({});
                    }}
                    className={`flex-row items-center justify-between p-4 rounded-2xl mb-3 border ${
                      diagnosis === item 
                        ? "bg-primary/10 border-primary" 
                        : "bg-white/50 border-white/50"
                    }`}
                  >
                    <Text className={`font-medium ${diagnosis === item ? "text-primary" : "text-slate-700"}`}>
                      {item}
                    </Text>
                    {diagnosis === item && <Check size={20} color={Colors.primary} />}
                  </TouchableOpacity>
                ))}

                {errors.diagnosis && (
                  <Text className="text-red-500 text-xs mb-4 ml-1">{errors.diagnosis}</Text>
                )}

                <View className="flex-row gap-3 mt-4">
                  <View className="flex-1">
                    <Button
                      label="Voltar"
                      variant="outline"
                      onPress={() => setStep(1)}
                    />
                  </View>
                  <View className="flex-2" style={{ flex: 2 }}>
                    <Button
                      label="Concluir"
                      onPress={handleRegister}
                      loading={isLoading}
                      icon={<UserPlus size={20} color="white" />}
                    />
                  </View>
                </View>
              </View>
            )}
          </BlurView>

          {/* Footer */}
          <View className="flex-row justify-center items-center mt-8 mb-4">
            <Text className="text-slate-500 font-medium">Já tem uma conta? </Text>
            <Link href="/(auth)/login">
              <Text className="text-primary font-extrabold">Entrar</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
