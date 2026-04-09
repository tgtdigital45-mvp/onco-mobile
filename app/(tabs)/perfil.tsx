import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { profileService, ClinicalProfile, UpdateProfileDto } from "@/services/profileService";
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius } from "@/constants/theme";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const CANCER_LABELS: Record<string, string> = {
  BREAST: "🎀 Mama",
  PROSTATE: "🔵 Próstata",
  LUNG: "🫁 Pulmão",
  COLORECTAL: "🔴 Cólon/Reto",
  STOMACH: "🟠 Estômago",
  HEMATOLOGICAL: "🩸 Hematológico",
  MELANOMA: "☀️ Melanoma",
  OTHER: "⚕️ Outro",
};

// ─── Medical ID ────────────────────────────────────────────────
const EMERGENCY_CONTACTS = [
  { name: 'Dr. Felipe Silva',      relation: 'Oncologista',  phone: '(11) 3456-7890' },
  { name: 'Maria (Filha)',          relation: 'Familiar',    phone: '(11) 91234-5678' },
  { name: 'Clínica Onco Centro SP', relation: 'Clínica',    phone: '(11) 2345-6789' },
];

function MedicalIDCard({ profile }: { profile: any }) {
  const allergies   = profile?.allergies   || 'Nenhuma registrada';
  const bloodType   = profile?.bloodType   || '—';
  const cancerType  = CANCER_LABELS[profile?.cancerType || 'OTHER'] || '⚕️ Outro';

  return (
    <View style={mid.card}>
      {/* Header vermelho — estilo Apple Medical ID */}
      <LinearGradient colors={['#FF2D55', '#FF6B35']} style={mid.header}>
        <Feather name="shield" size={20} color="#fff" />
        <Text style={mid.headerTitle}>Medical ID</Text>
        <Text style={mid.headerSub}>Em caso de emergência</Text>
      </LinearGradient>

      {/* Dados críticos */}
      <View style={mid.section}>
        <View style={mid.row}>
          <View style={[mid.iconBox, { backgroundColor: '#FF2D5515' }]}>
            <Feather name="droplet" size={14} color="#FF2D55" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={mid.rowLabel}>Tipo Sanguíneo</Text>
            <Text style={mid.rowValue}>{bloodType}</Text>
          </View>
        </View>

        <View style={mid.divider} />

        <View style={mid.row}>
          <View style={[mid.iconBox, { backgroundColor: '#FF950015' }]}>
            <Feather name="alert-triangle" size={14} color="#FF9500" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={mid.rowLabel}>Alergias</Text>
            <Text style={mid.rowValue}>{allergies}</Text>
          </View>
        </View>

        <View style={mid.divider} />

        <View style={mid.row}>
          <View style={[mid.iconBox, { backgroundColor: '#007AFF15' }]}>
            <Feather name="activity" size={14} color="#007AFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={mid.rowLabel}>Diagnóstico</Text>
            <Text style={mid.rowValue}>{cancerType}</Text>
          </View>
        </View>
      </View>

      {/* Contatos de emergência */}
      <View style={mid.contactsHeader}>
        <Feather name="phone-call" size={14} color="#FF2D55" />
        <Text style={mid.contactsTitle}>Contatos de Emergência</Text>
      </View>

      {EMERGENCY_CONTACTS.map((c, i) => (
        <TouchableOpacity
          key={i}
          style={mid.contactRow}
          onPress={() => Linking.openURL(`tel:${c.phone.replace(/\D/g, '')}`)}
          activeOpacity={0.7}
        >
          <View style={mid.contactInfo}>
            <Text style={mid.contactName}>{c.name}</Text>
            <Text style={mid.contactRelation}>{c.relation} · {c.phone}</Text>
          </View>
          <View style={mid.callBtn}>
            <Feather name="phone" size={14} color="#34C759" />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const mid = StyleSheet.create({
  card:           { borderRadius: 20, overflow: 'hidden', backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  header:         { paddingHorizontal: 18, paddingVertical: 14, gap: 2 },
  headerTitle:    { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: -0.4 },
  headerSub:      { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  section:        { padding: 16 },
  row:            { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  iconBox:        { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowLabel:       { fontSize: 11, fontWeight: '700', color: '#8E8E93', marginBottom: 2 },
  rowValue:       { fontSize: 14, fontWeight: '700', color: '#1C1C1E' },
  divider:        { height: 1, backgroundColor: 'rgba(0,0,0,0.05)', marginVertical: 4 },
  contactsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 10, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)', paddingTop: 14 },
  contactsTitle:  { fontSize: 13, fontWeight: '800', color: '#1C1C1E' },
  contactRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.04)' },
  contactInfo:    { flex: 1 },
  contactName:    { fontSize: 14, fontWeight: '700', color: '#1C1C1E' },
  contactRelation:{ fontSize: 12, color: '#8E8E93', marginTop: 2 },
  callBtn:        { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EDF9F0', alignItems: 'center', justifyContent: 'center' },
});



export default function PerfilScreen() {
  const [profile, setProfile] = useState<ClinicalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UpdateProfileDto>({});
  const router = useRouter();

  const loadProfile = useCallback(async () => {
    try {
      const data = await profileService.getProfile();
      setProfile(data);
      // Pre-preenche o form com os dados actuais
      setForm({
        bloodType: data.bloodType ?? "",
        tumorDetails: data.tumorDetails ?? "",
        allergies: data.allergies ?? "",
        activityGoal: data.activityGoal ?? "",
        lymphedemaTracking: data.lymphedemaTracking,
        hormoneTherapyDrug: data.hormoneTherapyDrug ?? "",
        psaTrackingEnabled: data.psaTrackingEnabled,
        smokingCessationModule: data.smokingCessationModule,
        stomaManagement: data.stomaManagement,
        uvAlertEnabled: data.uvAlertEnabled,
        bodyMappingEnabled: data.bodyMappingEnabled,
      });
    } catch {
      Alert.alert("Erro", "Não foi possível carregar o perfil.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleSave() {
    setSaving(true);
    try {
      // Filtra strings vazias para null-equivalente
      const payload: UpdateProfileDto = {
        ...form,
        bloodType: form.bloodType?.trim() || undefined,
        tumorDetails: form.tumorDetails?.trim() || undefined,
        allergies: form.allergies?.trim() || undefined,
        activityGoal: form.activityGoal?.trim() || undefined,
        hormoneTherapyDrug: form.hormoneTherapyDrug?.trim() || undefined,
      };
      const updated = await profileService.updateProfile(payload);
      setProfile(updated);
      Alert.alert("✅ Salvo", "Perfil clínico atualizado com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível salvar o perfil.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  const cancerType = profile?.cancerType ?? "OTHER";
  const isBreast = cancerType === "BREAST";
  const isProstate = cancerType === "PROSTATE";
  const isLung = cancerType === "LUNG";
  const isGI = ["COLORECTAL", "STOMACH"].includes(cancerType);
  const isMelanoma = cancerType === "MELANOMA";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Medical ID — topo em destaque */}
      <MedicalIDCard profile={profile} />

      {/* Diagnóstico */}
      <Card title="Diagnóstico">
        <Text style={styles.diagnosisText}>{CANCER_LABELS[cancerType]}</Text>
        <Text style={styles.diagnosisHint}>
          Para alterar o diagnóstico, contacta o suporte.
        </Text>
      </Card>

      {/* Dados Gerais */}
      <Card title="Informações Clínicas Gerais">
        <Text style={styles.fieldLabel}>Tipo Sanguíneo</Text>
        <View style={styles.bloodGrid}>
          {BLOOD_TYPES.map((bt) => (
            <Button
              key={bt}
              label={bt}
              onPress={() => setForm((f) => ({ ...f, bloodType: bt }))}
              variant={form.bloodType === bt ? "primary" : "secondary"}
              size="sm"
              style={styles.bloodBtn}
            />
          ))}
        </View>

        <Input
          label="Detalhes do tumor"
          value={form.tumorDetails ?? ""}
          onChangeText={(v) => setForm((f) => ({ ...f, tumorDetails: v }))}
          placeholder="Ex: Estadio II, HER2+..."
          multiline
        />

        <Input
          label="Alergias"
          value={form.allergies ?? ""}
          onChangeText={(v) => setForm((f) => ({ ...f, allergies: v }))}
          placeholder="Ex: Penicilina, Dipirona..."
          multiline
        />

        <Input
          label="Objetivo de atividade física"
          value={form.activityGoal ?? ""}
          onChangeText={(v) => setForm((f) => ({ ...f, activityGoal: v }))}
          placeholder="Ex: 30 min caminhada/dia"
        />
      </Card>

      {/* Módulos condicionais por tipo de câncer */}
      {isBreast && (
        <Card title="🎀 Módulo — Mama">
          <SwitchRow
            label="Rastreamento de Linfedema"
            value={form.lymphedemaTracking ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, lymphedemaTracking: v }))}
          />
          <Input
            label="Medicamento de terapia hormonal"
            value={form.hormoneTherapyDrug ?? ""}
            onChangeText={(v) => setForm((f) => ({ ...f, hormoneTherapyDrug: v }))}
            placeholder="Ex: Tamoxifeno 20mg"
          />
        </Card>
      )}

      {isProstate && (
        <Card title="🔵 Módulo — Próstata">
          <SwitchRow
            label="Habilitar rastreamento de PSA"
            value={form.psaTrackingEnabled ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, psaTrackingEnabled: v }))}
          />
        </Card>
      )}

      {isLung && (
        <Card title="🫁 Módulo — Pulmão">
          <SwitchRow
            label="Módulo de cessação do tabagismo"
            value={form.smokingCessationModule ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, smokingCessationModule: v }))}
          />
        </Card>
      )}

      {isGI && (
        <Card title="🔴 Módulo — Digestório">
          <SwitchRow
            label="Gerenciamento de estoma"
            value={form.stomaManagement ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, stomaManagement: v }))}
          />
        </Card>
      )}

      {isMelanoma && (
        <Card title="☀️ Módulo — Melanoma">
          <SwitchRow
            label="Alertas UV (radiação solar)"
            value={form.uvAlertEnabled ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, uvAlertEnabled: v }))}
          />
          <SwitchRow
            label="Mapeamento corporal"
            value={form.bodyMappingEnabled ?? false}
            onValueChange={(v) => setForm((f) => ({ ...f, bodyMappingEnabled: v }))}
          />
        </Card>
      )}

      {/* Modo Cuidador */}
      <Card title="👨‍⚕️ Modo Cuidador">
        <Text style={styles.diagnosisHint}>
          Convide familiares para acompanhar sua rotina (apenas leitura).
        </Text>
        <View style={{ marginTop: Spacing.sm }}>
          <Button 
            label="Gerenciar / Convidar Cuidadores" 
            onPress={() => router.push('/caregiver/invite')} 
            variant="secondary" 
          />
        </View>
      </Card>

      <View style={styles.saveWrapper}>
        <Button label="Salvar Alterações" onPress={handleSave} loading={saving} />
      </View>
    </ScrollView>
  );
}

// Sub-componente row de toggle acessível
function SwitchRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.white}
        accessible
        accessibilityLabel={label}
        accessibilityRole="switch"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  content: { padding: Spacing.md, paddingBottom: Spacing["2xl"] },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
  },
  loadingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  diagnosisText: {
    fontSize: Typography.xl,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  diagnosisHint: { fontSize: Typography.xs, color: Colors.textSecondary },
  fieldLabel: {
    fontSize: Typography.sm,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  bloodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  bloodBtn: { minWidth: 56 },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 52,
    paddingVertical: Spacing.sm,
  },
  switchLabel: { fontSize: Typography.sm, color: Colors.textPrimary, flex: 1, paddingRight: Spacing.md },
  saveWrapper: { marginTop: Spacing.lg },
});
