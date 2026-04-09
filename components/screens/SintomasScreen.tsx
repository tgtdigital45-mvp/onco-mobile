import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { cssInterop } from 'react-native-css-interop';

if (BlurView) cssInterop(BlurView, { className: 'style' });
if (LinearGradient) cssInterop(LinearGradient, { className: 'style' });
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SymptomLog, symptomsService } from '@/services/symptomsService';
import TriageAlertModal from '@/components/TriageAlertModal';
import { useAppStore } from '@/store/useAppStore';

const { width: SW } = Dimensions.get('window');

// ─── Design Tokens ─────────────────────────────────────────────
const C = {
  bg:      '#F2F2F7',
  surface: '#FFFFFF',
  dim:     '#F7F7FC',
  primary: '#007AFF',
  rose:    '#FF2D55',
  green:   '#34C759',
  orange:  '#FF9500',
  yellow:  '#FFD60A',
  text:    '#1C1C1E',
  textSec: '#8E8E93',
  border:  'rgba(0,0,0,0.06)',
};
const SHADOW = {
  shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
} as const;

// ─── Sintomas Comuns ───────────────────────────────────────────
const SYMPTOMS = [
  { name: 'Náusea',      icon: 'emoticon-confused-outline',  color: '#6366F1' },
  { name: 'Dor',         icon: 'alert-circle-outline',       color: '#EF4444' },
  { name: 'Fadiga',      icon: 'battery-low',                color: '#F59E0B' },
  { name: 'Febre',       icon: 'thermometer',                color: '#EC4899' },
  { name: 'Diarreia',    icon: 'water-outline',              color: '#10B981' },
  { name: 'Falta de Ar', icon: 'weather-windy',              color: '#3B82F6' },
  { name: 'Tontura',     icon: 'rotate-3d-variant',          color: '#8B5CF6' },
  { name: 'Boca Seca',   icon: 'water-off-outline',          color: '#F97316' },
  { name: 'Insônia',     icon: 'moon-waning-crescent',       color: '#0EA5E9' },
];

// ─── Helpers de intensidade ────────────────────────────────────
function intensityColor(val: number) {
  if (val === 0)   return '#E5E7EB';
  if (val <= 3)    return C.green;
  if (val <= 6)    return C.orange;
  if (val <= 8)    return '#F97316';
  return C.rose;
}
function intensityLabel(val: number) {
  if (val === 0)   return 'Nenhum';
  if (val <= 3)    return 'Leve';
  if (val <= 6)    return 'Moderado';
  if (val <= 8)    return 'Grave';
  return 'Muito Grave';
}

// ─── Slider de intensidade premium ───────────────────────────
function IntensitySlider({
  value, onChange,
}: { value: number; onChange: (v: number) => void }) {
  const steps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const color  = intensityColor(value);

  return (
    <View style={sl.wrap}>
      <View style={sl.header}>
        <Text style={sl.label}>Intensidade</Text>
        <View style={[sl.badge, { backgroundColor: color + '20' }]}>
          <Text style={[sl.badgeNum, { color }]}>{value}</Text>
          <Text style={[sl.badgeLabel, { color }]}> · {intensityLabel(value)}</Text>
        </View>
      </View>

      {/* Track visual */}
      <View style={sl.track}>
        <View style={[sl.fill, { width: `${(value / 10) * 100}%`, backgroundColor: color }]} />
      </View>

      {/* Dots tácteis */}
      <View style={sl.dotsRow}>
        {steps.map(s => {
          const active = s === value;
          const filled = s <= value;
          return (
            <TouchableOpacity
              key={s}
              onPress={() => onChange(s)}
              hitSlop={{ top: 14, bottom: 14, left: 6, right: 6 }}
              style={[
                sl.dot,
                { backgroundColor: filled ? color : '#E5E7EB' },
                active && { transform: [{ scale: 1.5 }], shadowColor: color, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.5, shadowRadius: 6, elevation: 6 },
              ]}
            />
          );
        })}
      </View>

      {/* Legendas */}
      <View style={sl.legends}>
        <Text style={sl.legendText}>0 · Nenhum</Text>
        <Text style={sl.legendText}>5 · Moderado</Text>
        <Text style={sl.legendText}>10 · Grave</Text>
      </View>
    </View>
  );
}

const sl = StyleSheet.create({
  wrap:        { gap: 14 },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label:       { fontSize: 15, fontWeight: '700', color: C.text },
  badge:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeNum:    { fontSize: 15, fontWeight: '900' },
  badgeLabel:  { fontSize: 12, fontWeight: '600' },
  track:       { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  fill:        { height: '100%', borderRadius: 3 },
  dotsRow:     { flexDirection: 'row', justifyContent: 'space-between', marginTop: -2 },
  dot:         { width: 14, height: 14, borderRadius: 7 },
  legends:     { flexDirection: 'row', justifyContent: 'space-between' },
  legendText:  { fontSize: 10, color: C.textSec, fontWeight: '500' },
});

// ─── Selector de Horário ───────────────────────────────────────
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

function TimePicker({
  label, value, onChange,
}: { label: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={tp.wrap}>
      <Text style={tp.label}>{label}</Text>
      <TouchableOpacity style={tp.btn} onPress={() => setOpen(!open)}>
        <Feather name="clock" size={14} color={C.primary} />
        <Text style={tp.btnText}>{value || 'Selecionar'}</Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={14} color={C.textSec} />
      </TouchableOpacity>
      {open && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tp.scroll}>
          {HOURS.map(h => (
            <TouchableOpacity
              key={h}
              onPress={() => { onChange(h); setOpen(false); }}
              style={[tp.chip, value === h && tp.chipActive]}
            >
              <Text style={[tp.chipText, value === h && tp.chipTextActive]}>{h}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const tp = StyleSheet.create({
  wrap:          { gap: 8 },
  label:         { fontSize: 13, fontWeight: '700', color: C.textSec },
  btn:           { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.dim, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  btnText:       { flex: 1, fontSize: 14, fontWeight: '600', color: C.text },
  scroll:        { marginTop: 4 },
  chip:          { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: C.surface, marginRight: 8 },
  chipActive:    { backgroundColor: C.primary },
  chipText:      { fontSize: 13, fontWeight: '600', color: C.textSec },
  chipTextActive:{ color: '#fff' },
});

// ─── Card de histórico ─────────────────────────────────────────
function HistoryCard({ log }: { log: SymptomLog & { symptomName: string; intensity: number; notes?: string; loggedAt: string } }) {
  const color = intensityColor(log.intensity);
  return (
    <View style={[hc.card, SHADOW]}>
      <View style={[hc.accent, { backgroundColor: color }]} />
      <View style={hc.body}>
        <View style={hc.topRow}>
          <Text style={hc.name}>{log.symptomName}</Text>
          <View style={[hc.chip, { backgroundColor: color + '20' }]}>
            <Text style={[hc.chipText, { color }]}>Nv. {log.intensity}</Text>
          </View>
        </View>
        <View style={hc.bottomRow}>
          <Text style={hc.date}>
            {format(parseISO(log.loggedAt), "dd 'de' MMM, HH:mm", { locale: ptBR })}
          </Text>
          {log.notes && <Text style={hc.notes} numberOfLines={1}>{log.notes}</Text>}
        </View>
      </View>
    </View>
  );
}

const hc = StyleSheet.create({
  card:      { flexDirection: 'row', backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
  accent:    { width: 5 },
  body:      { flex: 1, padding: 14, gap: 6 },
  topRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name:      { fontSize: 16, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
  chip:      { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  chipText:  { fontSize: 12, fontWeight: '800' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date:      { fontSize: 12, color: C.textSec },
  notes:     { fontSize: 12, color: C.textSec, flex: 1, fontStyle: 'italic' },
});

// ─── Estado inicial do form ────────────────────────────────────
const INITIAL_FORM = {
  name:      '',
  intensity: 0,
  notes:     '',
  startTime: '',
  endTime:   '',
};

// ─── Tela Principal ────────────────────────────────────────────
export default function SintomasScreen() {
  const { symptoms, syncSymptoms } = useAppStore();
  const [form, setForm]           = useState(INITIAL_FORM);
  const [loading, setLoading]     = useState(!symptoms.length);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showTriage, setShowTriage] = useState(false);
  const [triageSymptom, setTriageSymptom] = useState('');

  const handleChange = useCallback(<K extends keyof typeof INITIAL_FORM>(key: K, val: (typeof INITIAL_FORM)[K]) => {
    setForm(prev => ({ ...prev, [key]: val }));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await syncSymptoms();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (!form.name) return Alert.alert('Atenção', 'Selecione um sintoma.');
    try {
      setSubmitting(true);
      const notesPayload = [
        form.notes.trim(),
        form.startTime && `Início: ${form.startTime}`,
        form.endTime   && `Fim: ${form.endTime}`,
      ].filter(Boolean).join(' · ');

      const res = await symptomsService.logSymptom({
        symptomName: form.name,
        intensity:   form.intensity,
        notes:       notesPayload || undefined,
      });

      if (res.isRedFlag || form.intensity >= 8) {
        setTriageSymptom(form.name);
        setShowTriage(true);
      } else {
        Alert.alert('✅ Registrado', 'Sintoma salvo com sucesso.');
      }

      setForm(INITIAL_FORM);
      await syncSymptoms();
    } catch {
      Alert.alert('Erro', 'Não foi possível registrar o sintoma.');
    } finally {
      setSubmitting(false);
    }
  };

  const isFormReady = form.name !== '';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
        >
          {/* ── Título ───────────────────────────────── */}
          <View style={s.titleRow}>
            <View>
              <Text style={s.title}>Sintomas</Text>
              <Text style={s.subtitle}>Como você está se sentindo?</Text>
            </View>
            {symptoms.length > 0 && (
              <View style={s.countBadge}>
                <Text style={s.countText}>{symptoms.length}</Text>
                <Text style={s.countLabel}> registros</Text>
              </View>
            )}
          </View>

          {/* ── Card de Registro ─────────────────────── */}
          <View style={[s.card, SHADOW]}>
            <BlurView intensity={12} tint="light" style={StyleSheet.absoluteFillObject} />
            <View style={s.cardInner}>

              {/* Grid de Sintomas */}
              <Text style={s.sectionLabel}>O que você está sentindo?</Text>
              <View style={s.sympGrid}>
                {SYMPTOMS.map(sym => {
                  const active = form.name === sym.name;
                  return (
                    <TouchableOpacity
                      key={sym.name}
                      onPress={() => handleChange('name', active ? '' : sym.name)}
                      style={[s.sympItem, active && { borderColor: sym.color, backgroundColor: sym.color + '12' }]}
                      activeOpacity={0.7}
                      accessible={true}
                      accessibilityLabel={`Sintoma: ${sym.name}`}
                      accessibilityHint={active ? "Selecionado. Toque para desmarcar." : "Toque para selecionar este sintoma."}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <View style={[s.sympIcon, { backgroundColor: sym.color + '20' }]}>
                        <MaterialCommunityIcons name={sym.icon as any} size={24} color={sym.color} />
                      </View>
                      <Text style={[s.sympLabel, active && { color: sym.color, fontWeight: '700' }]}>
                        {sym.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Formulário expandido ao selecionar sintoma */}
              {isFormReady && (
                <View style={s.formExpanded}>
                  <View style={s.divider} />

                  {/* Intensidade */}
                  <IntensitySlider value={form.intensity} onChange={v => handleChange('intensity', v)} />

                  <View style={s.divider} />

                  {/* Horários */}
                  <Text style={s.sectionLabel}>Duração (opcional)</Text>
                  <View style={s.timeRow}>
                    <View style={{ flex: 1 }}>
                      <TimePicker label="Início" value={form.startTime} onChange={v => handleChange('startTime', v)} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <TimePicker label="Fim"    value={form.endTime}   onChange={v => handleChange('endTime',   v)} />
                    </View>
                  </View>

                  <View style={s.divider} />

                  {/* Observações */}
                  <Text style={s.sectionLabel}>Observações</Text>
                  <TextInput
                    value={form.notes}
                    onChangeText={v => handleChange('notes', v)}
                    placeholder="Algum detalhe adicional?"
                    placeholderTextColor={C.textSec}
                    multiline
                    style={s.notesInput}
                    numberOfLines={3}
                  />

                  {/* Botão */}
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={submitting}
                    style={s.submitWrap}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={form.intensity >= 7 ? [C.rose, '#FF6B35'] : [C.green, '#25A244']}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={s.submitBtn}
                    >
                      {submitting
                        ? <ActivityIndicator color="#fff" />
                        : (
                          <>
                            <Feather name="check-circle" size={18} color="#fff" />
                            <Text style={s.submitText}>
                              {form.intensity >= 8 ? '🚨 Registrar — Urgente' : 'Registrar Sintoma'}
                            </Text>
                          </>
                        )
                      }
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}

              {!isFormReady && (
                <View style={s.promptBox}>
                  <Feather name="arrow-up" size={18} color={C.textSec} />
                  <Text style={s.promptText}>Selecione um sintoma acima para registrar</Text>
                </View>
              )}
            </View>
          </View>

          {/* ── Histórico ────────────────────────────── */}
          {symptoms.length > 0 && (
            <View>
              <View style={s.histHeader}>
                <Text style={s.histTitle}>Histórico Recente</Text>
                <Text style={s.histCaption}>Últimas {Math.min(symptoms.length, 10)} entradas</Text>
              </View>
              <View style={s.histList}>
                {(symptoms as any[]).slice(0, 10).map((log: any) => (
                  <HistoryCard key={log.id} log={log} />
                ))}
              </View>
            </View>
          )}

          {symptoms.length === 0 && !loading && (
            <View style={s.empty}>
              <Feather name="activity" size={40} color={C.textSec} />
              <Text style={s.emptyTitle}>Nenhum sintoma registrado</Text>
              <Text style={s.emptySub}>Registre como está se sentindo acima</Text>
            </View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>

      <TriageAlertModal
        visible={showTriage}
        onClose={() => setShowTriage(false)}
        symptomName={triageSymptom}
      />
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────
const s = StyleSheet.create({
  scroll:       { paddingHorizontal: 20, paddingTop: 8, gap: 24 },

  titleRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 8 },
  title:        { fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 },
  subtitle:     { fontSize: 14, color: C.textSec, marginTop: 3 },
  countBadge:   { flexDirection: 'row', alignItems: 'baseline', backgroundColor: 'rgba(0,122,255,0.1)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  countText:    { fontSize: 16, fontWeight: '900', color: C.primary },
  countLabel:   { fontSize: 12, color: C.textSec },

  card:         { borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.88)' },
  cardInner:    { padding: 18 },

  sectionLabel: { fontSize: 13, fontWeight: '700', color: C.textSec, marginBottom: 12 },

  sympGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  sympItem:     { width: (SW - 64) / 3, alignItems: 'center', padding: 12, borderRadius: 18, borderWidth: 2, borderColor: 'rgba(0,0,0,0.05)', backgroundColor: C.dim, gap: 6 },
  sympIcon:     { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  sympLabel:    { fontSize: 11, color: C.textSec, textAlign: 'center', fontWeight: '500' },

  formExpanded: { gap: 18, marginTop: 4 },
  divider:      { height: 1, backgroundColor: C.border },
  timeRow:      { flexDirection: 'row', gap: 12 },
  notesInput:   { backgroundColor: C.dim, borderRadius: 14, padding: 14, minHeight: 80, fontSize: 14, color: C.text, textAlignVertical: 'top', lineHeight: 20 },

  submitWrap:   { borderRadius: 16, overflow: 'hidden' },
  submitBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52 },
  submitText:   { fontSize: 16, fontWeight: '700', color: '#fff' },

  promptBox:    { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, backgroundColor: C.dim, borderRadius: 16, marginTop: 12 },
  promptText:   { fontSize: 13, color: C.textSec },

  histHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  histTitle:    { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  histCaption:  { fontSize: 13, color: C.textSec },
  histList:     { gap: 10, marginTop: 12 },

  empty:        { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyTitle:   { fontSize: 16, fontWeight: '700', color: C.text },
  emptySub:     { fontSize: 13, color: C.textSec },
});
