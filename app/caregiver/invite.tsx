import React, { useState } from 'react';
import { View, Text, TextInput, Alert, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { caregiverService } from '@/services/caregiverService';
import { useRouter } from 'expo-router';

export default function InviteCaregiverScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleInvite = async () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Email inválido', 'Digite um endereço de email válido.');
      return;
    }

    try {
      setLoading(true);
      await caregiverService.inviteCaregiver(email);
      Alert.alert('Sucesso', 'Cuidador convidado com sucesso!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Não foi possível convidar o cuidador.';
      Alert.alert('Erro', msg);
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Modo Cuidador</Text>
      <Text style={styles.description}>
        Convide um familiar ou assistente para acessar a sua rotina no modo "Somente Leitura". Eles poderão acompanhar sua adesão aos medicamentos e sintomas cadastrados, promovendo tranquilidade e apoio no seu dia a dia.
      </Text>

      <Text style={styles.label}>Email do Cuidador</Text>
      <TextInput
        style={styles.input}
        placeholder="exemplo@cuidador.com"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Button
        label="Enviar Convite"
        onPress={handleInvite}
        loading={loading}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.lg,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  description: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  label: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  }
});
