import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SafeAreaView } from "react-native-safe-area-context";
import { Medication, medicationsService } from "@/services/medicationsService";
import { MedicationWizard } from "@/components/modals/MedicationWizard";

// ─── Design Tokens ─────────────────────────────────────────────
const C = {
  bg:      '#F2F2F7',
  surface: '#FFFFFF',
  dim:     '#F7F7FC',
  primary: '#007AFF',
  rose:    '#FF2D55',
  green:   '#34C759',
  orange:  '#FF9500',
  text:    '#1C1C1E',
  textSec: '#8E8E93',
  border:  'rgba(0,0,0,0.06)',
  glass:   'rgba(255,255,255,0.88)',
};
const SHADOW = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07,
  shadowRadius: 14,
  elevation: 4,
} as const;

const { width: SW } = Dimensions.get("window");

// ─── Helper: parse metadata visual ────────────────────────────
function parseMeta(instructions: string | null): {
  icon: string; colorLeft: string; colorRight: string; times: string[];
} {
  const defaults = { icon: 'plus-square', colorLeft: '#FFFFFF', colorRight: C.primary, times: ['—'] };
  if (!instructions) return defaults;
  try {
    return { ...defaults, ...JSON.parse(instructions) };
  } catch {
    return defaults;
  }
}

// ─── Cartão de Medicamento ─────────────────────────────────────
function MedCard({
  med,
  onTake,
  taking,
}: {
  med: Medication;
  onTake: (med: Medication) => void;
  taking: boolean;
}) {
  const meta  = parseMeta(med.instructions);
  const taken = med.logs?.some(l => l.status === 'TAKEN') ?? false;
  const times = meta.times.join(' · ');

  return (
    <View style={[mc.card, SHADOW]}>
      <BlurView intensity={14} tint="light" style={StyleSheet.absoluteFillObject} />
      <View style={mc.inner}>
        {/* Ícone com gradiente */}
        <LinearGradient
          colors={[meta.colorRight, meta.colorLeft]}
          style={mc.iconGrad}
        >
          <Feather name={meta.icon as any} size={22} color="#fff" />
        </LinearGradient>

        {/* Info */}
        <View style={mc.info}>
          <Text style={[mc.name, taken && mc.nameDone]}>{med.name}</Text>
          <Text style={mc.dose}>{med.dosage}</Text>
          <View style={mc.timesRow}>
            <Feather name="clock" size={10} color={C.primary} />
            <Text style={mc.timesText}>{times}</Text>
          </View>
        </View>

        {/* Botão */}
        <TouchableOpacity
          style={[mc.btn, taken ? mc.btnTaken : mc.btnActive]}
          onPress={() => !taken && onTake(med)}
          activeOpacity={taken ? 1 : 0.8}
          disabled={taking || taken}
        >
          {taking && !taken
            ? <ActivityIndicator size="small" color="#fff" />
            : taken
            ? <Feather name="check" size={16} color={C.green} />
            : <Text style={mc.btnText}>Tomar</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const mc = StyleSheet.create({
  card:      { borderRadius: 20, overflow: 'hidden', backgroundColor: C.glass, marginBottom: 10 },
  inner:     { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  iconGrad:  { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  info:      { flex: 1 },
  name:      { fontSize: 16, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  nameDone:  { textDecorationLine: 'line-through', color: C.textSec },
  dose:      { fontSize: 12, color: C.textSec, marginTop: 2 },
  timesRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  timesText: { fontSize: 11, color: C.primary, fontWeight: '600' },
  btn:       { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20 },
  btnActive: { backgroundColor: C.green },
  btnTaken:  { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EDF9F0', paddingHorizontal: 0, alignItems: 'center', justifyContent: 'center' },
  btnText:   { fontSize: 13, fontWeight: '700', color: '#fff' },
});

// ─── Ecrã Principal ────────────────────────────────────────────
export default function MedicamentosScreen() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading]         = useState(true);
  const [takingId, setTakingId]       = useState<string | null>(null);
  const [selectedDate, setSelectedDate]   = useState(new Date());
  const [showWizard, setShowWizard]       = useState(false);

  const startDate = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays  = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await medicationsService.getMedications();
      setMedications(data);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os medicamentos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  const handleTake = async (med: Medication) => {
    try {
      setTakingId(med.id);
      await medicationsService.takeMedication(med.id, "TAKEN");
      await load();
    } catch {
      Alert.alert("Erro", "Falha ao registrar dose.");
    } finally {
      setTakingId(null);
    }
  };

  const regular = medications.filter(m => !m.isSos);
  const sos     = medications.filter(m => m.isSos);

  return (
    <View style={s.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scroll}
        >
          {/* ── Cabeçalho ─────────────────────────────── */}
          <View style={s.header}>
            <View>
              <Text style={s.title}>Medicamentos</Text>
              <Text style={s.subtitle}>
                {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowWizard(true)}
              style={s.addBtn}
              activeOpacity={0.8}
            >
              <LinearGradient colors={[C.primary, '#0066CC']} style={s.addBtnGrad}>
                <Feather name="plus" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* ── Calendário Semanal ────────────────────── */}
          <View style={s.weekRow}>
            {weekDays.map((day) => {
              const isSel   = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              return (
                <TouchableOpacity
                  key={day.toISOString()}
                  onPress={() => setSelectedDate(day)}
                  style={s.dayCol}
                  activeOpacity={0.7}
                >
                  <Text style={s.dayName}>
                    {format(day, "eee", { locale: ptBR }).charAt(0).toUpperCase()}
                  </Text>
                  <View style={[s.dayCircle, isSel && s.dayCircleActive]}>
                    <Text style={[s.dayNum, isSel && s.dayNumActive]}>
                      {format(day, "d")}
                    </Text>
                  </View>
                  <View style={[s.todayDot, isToday && s.todayDotVisible]} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Doses de Hoje ─────────────────────────── */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Doses de Hoje</Text>
              {regular.length > 0 && (
                <Text style={s.sectionCaption}>
                  {regular.filter(m => m.logs?.some(l => l.status === 'TAKEN')).length}/{regular.length} tomados
                </Text>
              )}
            </View>

            {loading && medications.length === 0 ? (
              <View style={s.emptyState}>
                <ActivityIndicator color={C.primary} />
              </View>
            ) : regular.length === 0 ? (
              <TouchableOpacity
                style={s.emptyCard}
                onPress={() => setShowWizard(true)}
                activeOpacity={0.7}
              >
                <Feather name="plus-circle" size={32} color={C.primary} />
                <Text style={s.emptyTitle}>Adicionar medicamento</Text>
                <Text style={s.emptyText}>Toque aqui para cadastrar sua rotina de medicação</Text>
              </TouchableOpacity>
            ) : (
              regular.map(m => (
                <MedCard
                  key={m.id}
                  med={m}
                  onTake={handleTake}
                  taking={takingId === m.id}
                />
              ))
            )}
          </View>

          {/* ── SOS / Esporádicos ─────────────────────── */}
          {sos.length > 0 && (
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Resgate (SOS)</Text>
                <View style={s.sosBadge}>
                  <Feather name="alert-circle" size={11} color={C.rose} />
                  <Text style={s.sosBadgeText}>{sos.length}</Text>
                </View>
              </View>
              {sos.map(m => (
                <MedCard
                  key={m.id}
                  med={m}
                  onTake={handleTake}
                  taking={takingId === m.id}
                />
              ))}
            </View>
          )}

          {/* ── Todos os Medicamentos ─────────────────── */}
          {medications.length > 0 && (
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Cadastrados</Text>
                <Text style={s.sectionCaption}>{medications.length} total</Text>
              </View>
              {medications.map(m => {
                const meta = parseMeta(m.instructions);
                return (
                  <View key={`list-${m.id}`} style={[s.listCard, SHADOW]}>
                    <BlurView intensity={10} tint="light" style={StyleSheet.absoluteFillObject} />
                    <View style={s.listInner}>
                      <LinearGradient colors={[meta.colorRight, meta.colorLeft]} style={s.listIcon}>
                        <Feather name={meta.icon as any} size={20} color="#fff" />
                      </LinearGradient>
                      <View style={{ flex: 1 }}>
                        <Text style={s.listName}>{m.name}</Text>
                        <Text style={s.listDose}>{m.dosage}</Text>
                      </View>
                      {m.isSos && (
                        <View style={s.sosPill}>
                          <Text style={s.sosPillText}>SOS</Text>
                        </View>
                      )}
                      <Feather name="chevron-right" size={18} color={C.border} />
                    </View>
                  </View>
                );
              })}

              <TouchableOpacity
                style={s.addMoreBtn}
                onPress={() => setShowWizard(true)}
                activeOpacity={0.7}
              >
                <Feather name="plus" size={16} color={C.primary} />
                <Text style={s.addMoreText}>Adicionar medicamento</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>

      {/* ── Wizard Modal ──────────────────────────────── */}
      <MedicationWizard
        visible={showWizard}
        onClose={() => setShowWizard(false)}
        onSaved={load}
      />
    </View>
  );
}

// ─── Estilos ───────────────────────────────────────────────────
const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: C.bg },
  scroll:        { paddingHorizontal: 20, paddingTop: 8, gap: 28 },

  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 8 },
  title:         { fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 },
  subtitle:      { fontSize: 14, color: C.textSec, marginTop: 3, textTransform: 'capitalize' },
  addBtn:        { marginTop: 4 },
  addBtnGrad:    { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  weekRow:       { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol:        { alignItems: 'center', gap: 6 },
  dayName:       { fontSize: 11, fontWeight: '700', color: C.textSec },
  dayCircle:     { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayCircleActive:{ backgroundColor: C.text },
  dayNum:        { fontSize: 16, fontWeight: '700', color: C.text },
  dayNumActive:  { color: '#fff' },
  todayDot:      { width: 5, height: 5, borderRadius: 3, backgroundColor: 'transparent' },
  todayDotVisible:{ backgroundColor: C.primary },

  section:       { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle:  { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  sectionCaption:{ fontSize: 13, color: C.textSec },

  emptyState:    { alignItems: 'center', padding: 32 },
  emptyCard:     { backgroundColor: C.glass, borderRadius: 20, padding: 28, alignItems: 'center', gap: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(0,122,255,0.3)' },
  emptyTitle:    { fontSize: 16, fontWeight: '700', color: C.primary },
  emptyText:     { fontSize: 13, color: C.textSec, textAlign: 'center', lineHeight: 18 },

  sosBadge:      { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,45,85,0.10)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  sosBadgeText:  { fontSize: 12, fontWeight: '700', color: C.rose },

  listCard:      { borderRadius: 18, overflow: 'hidden', backgroundColor: C.glass },
  listInner:     { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  listIcon:      { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  listName:      { fontSize: 15, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
  listDose:      { fontSize: 12, color: C.textSec, marginTop: 2 },
  sosPill:       { backgroundColor: 'rgba(255,45,85,0.10)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  sosPillText:   { fontSize: 10, fontWeight: '800', color: C.rose },

  addMoreBtn:    { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 16, justifyContent: 'center' },
  addMoreText:   { fontSize: 15, fontWeight: '700', color: C.primary },
});
