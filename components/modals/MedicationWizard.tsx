import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions,
  Animated,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Rect, G, Circle } from 'react-native-svg';
import { medicationsService } from '@/services/medicationsService';

// ─── Design Tokens ────────────────────────────────────────────
const C = {
  bg:       '#F2F2F7',
  surface:  '#FFFFFF',
  dim:      '#F7F7FC',
  primary:  '#007AFF',
  rose:     '#FF2D55',
  green:    '#34C759',
  orange:   '#FF9500',
  text:     '#1C1C1E',
  textSec:  '#8E8E93',
  border:   'rgba(0,0,0,0.07)',
  glass:    'rgba(255,255,255,0.88)',
};
const CARD_SHADOW = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07,
  shadowRadius: 16,
  elevation: 4,
} as const;

const { width: SW } = Dimensions.get('window');

// ─── Dados dos Passos ─────────────────────────────────────────
const STEPS = [
  { title: 'Como se chama?',        subtitle: 'Informe o nome do medicamento' },
  { title: 'Qual o tipo?',          subtitle: 'Selecione a forma farmacêutica' },
  { title: 'Dosagem',               subtitle: 'Defina a dose e a unidade de medida' },
  { title: 'Identidade visual',     subtitle: 'Escolha um ícone para identificação rápida' },
  { title: 'Cores do comprimido',   subtitle: 'Facilita a conferência visual da dose' },
  { title: 'Agendamento',           subtitle: 'Defina frequência e horários' },
];

const MED_TYPES = [
  { id: 'CAPSULA',    label: 'Cápsula',    icon: 'circle' as const },
  { id: 'COMPRIMIDO', label: 'Comprimido', icon: 'square' as const },
  { id: 'LIQUIDO',    label: 'Líquido',    icon: 'droplet' as const },
  { id: 'INJECAO',    label: 'Injeção',    icon: 'zap' as const },
  { id: 'ADESIVO',    label: 'Adesivo',    icon: 'layers' as const },
  { id: 'INALACAO',   label: 'Inalação',   icon: 'wind' as const },
];

const MED_UNITS = ['mg', 'ml', 'mcg', 'UI', 'gotas', 'cp'];

const MED_ICONS: Array<keyof typeof Feather.glyphMap> = [
  'plus-square', 'heart', 'activity', 'thermometer',
  'shield', 'star', 'sun', 'moon',
  'zap', 'battery', 'cpu', 'globe',
];

const PILL_COLORS = [
  '#FFFFFF', '#FFD60A', '#FF453A', '#30D158',
  '#007AFF', '#5856D6', '#FF9F0A', '#64D2FF',
  '#BF5AF2', '#FF375F', '#32D74B', '#F2F2F7',
];

const FREQUENCIES = [
  { id: 'DAILY',      label: 'Uma vez por dia',     times: ['08:00'] },
  { id: 'TWICE',      label: 'Duas vezes por dia',   times: ['08:00', '20:00'] },
  { id: 'THREE',      label: 'Três vezes por dia',   times: ['08:00', '14:00', '20:00'] },
  { id: 'AS_NEEDED',  label: 'Conforme necessário',  times: [] },
];

// ─── Tipos do Wizard ──────────────────────────────────────────
interface WizardData {
  name: string;
  type: string;
  dose: string;
  unit: string;
  icon: keyof typeof Feather.glyphMap;
  colorLeft: string;
  colorRight: string;
  frequency: string;
  times: string[];
  isSos: boolean;
}

const INITIAL_DATA: WizardData = {
  name: '',
  type: 'COMPRIMIDO',
  dose: '',
  unit: 'mg',
  icon: 'plus-square',
  colorLeft: '#FFFFFF',
  colorRight: '#007AFF',
  frequency: 'DAILY',
  times: ['08:00'],
  isSos: false,
};

// ─── Pílula SVG Preview ───────────────────────────────────────
function PillPreview({ colorLeft, colorRight, size = 64 }: { colorLeft: string; colorRight: string; size?: number }) {
  const w = size * 2.2;
  const h = size;
  const r = h / 2;

  return (
    <Svg width={w} height={h}>
      {/* Corpo completo */}
      <Rect x={r} y={0} width={w - r * 2} height={h} fill={colorRight} />
      {/* Metade esquerda */}
      <Circle cx={r} cy={r} r={r} fill={colorLeft} />
      {/* Metade direita */}
      <Circle cx={w - r} cy={r} r={r} fill={colorRight} />
      {/* Linha divisória */}
      <Rect x={w / 2 - 1} y={4} width={2} height={h - 8} fill="rgba(0,0,0,0.10)" />
    </Svg>
  );
}

// ─── Seletor de Cor ───────────────────────────────────────────
function ColorGrid({
  selected,
  onSelect,
  label,
}: { selected: string; onSelect: (c: string) => void; label: string }) {
  return (
    <View style={cgS.wrap}>
      <Text style={cgS.label}>{label}</Text>
      <View style={cgS.grid}>
        {PILL_COLORS.map(c => (
          <TouchableOpacity
            key={c}
            onPress={() => onSelect(c)}
            style={[
              cgS.dot,
              { backgroundColor: c },
              c === '#FFFFFF' && { borderWidth: 1, borderColor: C.border },
              selected === c && cgS.dotSelected,
            ]}
          />
        ))}
      </View>
    </View>
  );
}
const cgS = StyleSheet.create({
  wrap:        { marginBottom: 20 },
  label:       { fontSize: 13, fontWeight: '600', color: C.textSec, marginBottom: 10 },
  grid:        { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  dot:         { width: 38, height: 38, borderRadius: 19 },
  dotSelected: { transform: [{ scale: 1.25 }], shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
});

// ─── Passos ───────────────────────────────────────────────────

function Step0({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  return (
    <View style={step.centered}>
      <TextInput
        value={data.name}
        onChangeText={v => onChange('name', v)}
        placeholder="Ex: Ondansetrona"
        placeholderTextColor={C.textSec}
        style={step.bigInput}
        autoFocus
        returnKeyType="next"
        maxLength={60}
      />
      <Text style={step.hint}>Nome genérico ou comercial</Text>
    </View>
  );
}

function Step1({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  return (
    <View style={step.grid2}>
      {MED_TYPES.map(t => {
        const active = data.type === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            style={[step.typeCard, active && step.typeCardActive]}
            onPress={() => onChange('type', t.id)}
            activeOpacity={0.75}
          >
            <View style={[step.typeIcon, active && { backgroundColor: C.primary }]}>
              <Feather name={t.icon} size={24} color={active ? '#fff' : C.textSec} />
            </View>
            <Text style={[step.typeLabel, active && { color: C.primary, fontWeight: '700' }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function Step2({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  return (
    <View style={step.doseWrap}>
      {/* Dose */}
      <View style={step.doseRow}>
        <TextInput
          value={data.dose}
          onChangeText={v => onChange('dose', v)}
          placeholder="0"
          placeholderTextColor={C.textSec}
          keyboardType="numeric"
          style={step.doseInput}
          maxLength={8}
        />
        <Text style={step.doseLabel}>{data.unit}</Text>
      </View>

      {/* Unidades */}
      <Text style={step.sectionLabel}>Unidade de medida</Text>
      <View style={step.unitRow}>
        {MED_UNITS.map(u => (
          <TouchableOpacity
            key={u}
            style={[step.unitChip, data.unit === u && step.unitChipActive]}
            onPress={() => onChange('unit', u)}
          >
            <Text style={[step.unitText, data.unit === u && { color: '#fff' }]}>{u}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function Step3({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  return (
    <View>
      <Text style={step.sectionLabel}>Escolha um ícone</Text>
      <View style={step.iconGrid}>
        {MED_ICONS.map(ic => {
          const active = data.icon === ic;
          return (
            <TouchableOpacity
              key={ic}
              style={[step.iconItem, active && step.iconItemActive]}
              onPress={() => onChange('icon', ic)}
            >
              <Feather name={ic} size={28} color={active ? '#fff' : C.textSec} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function Step4({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  return (
    <View>
      {/* Preview da pílula */}
      <View style={step.pillPreviewWrap}>
        <PillPreview colorLeft={data.colorLeft} colorRight={data.colorRight} size={52} />
        <Text style={step.pillPreviewHint}>Pré-visualização</Text>
      </View>
      <ColorGrid label="Lado esquerdo" selected={data.colorLeft} onSelect={c => onChange('colorLeft', c)} />
      <ColorGrid label="Lado direito"  selected={data.colorRight} onSelect={c => onChange('colorRight', c)} />
    </View>
  );
}

function Step5({ data, onChange }: { data: WizardData; onChange: (k: keyof WizardData, v: any) => void }) {
  const freqData = FREQUENCIES.find(f => f.id === data.frequency);

  const handleFreqChange = (freq: typeof FREQUENCIES[number]) => {
    onChange('frequency', freq.id);
    onChange('times', [...freq.times]);
  };

  const toggleTime = (t: string) => {
    const has = data.times.includes(t);
    if (has && data.times.length === 1) return; // mínimo 1 horário
    onChange('times', has ? data.times.filter(x => x !== t) : [...data.times, t].sort());
  };

  const allTimes = ['06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00','22:00'];

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Frequência */}
      <Text style={step.sectionLabel}>Frequência</Text>
      <View style={step.freqList}>
        {FREQUENCIES.map(f => {
          const active = data.frequency === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              style={[step.freqItem, active && step.freqItemActive]}
              onPress={() => handleFreqChange(f)}
            >
              <View style={[step.freqDot, active && { backgroundColor: C.primary }]} />
              <Text style={[step.freqLabel, active && { color: C.primary, fontWeight: '700' }]}>
                {f.label}
              </Text>
              {active && <Feather name="check" size={16} color={C.primary} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Horários (apenas para frequências com horário) */}
      {data.frequency !== 'AS_NEEDED' && (
        <>
          <Text style={step.sectionLabel}>Horários</Text>
          <View style={step.timeGrid}>
            {allTimes.map(t => {
              const active = data.times.includes(t);
              return (
                <TouchableOpacity
                  key={t}
                  style={[step.timeChip, active && step.timeChipActive]}
                  onPress={() => toggleTime(t)}
                >
                  <Text style={[step.timeText, active && { color: '#fff', fontWeight: '700' }]}>{t}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

      {/* SOS toggle */}
      <View style={step.sosRow}>
        <View style={{ flex: 1 }}>
          <Text style={step.sosTitle}>Medicamento de resgate (SOS)</Text>
          <Text style={step.sosSub}>Usado só quando necessário, sem horário fixo</Text>
        </View>
        <TouchableOpacity
          onPress={() => onChange('isSos', !data.isSos)}
          style={[step.toggle, data.isSos && step.toggleOn]}
        >
          <View style={[step.toggleThumb, data.isSos && step.toggleThumbOn]} />
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Resumo Final ─────────────────────────────────────────────
function ReviewCard({ data }: { data: WizardData }) {
  const freq = FREQUENCIES.find(f => f.id === data.frequency);
  return (
    <View style={rev.card}>
      {/* Ícone + nome */}
      <View style={rev.header}>
        <LinearGradient colors={[C.primary, '#5AC8FA']} style={rev.iconBg}>
          <Feather name={data.icon} size={26} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={rev.name}>{data.name || 'Sem nome'}</Text>
          <Text style={rev.type}>{data.type}</Text>
        </View>
        <PillPreview colorLeft={data.colorLeft} colorRight={data.colorRight} size={24} />
      </View>

      <View style={rev.divider} />

      {/* Dose */}
      <View style={rev.row}>
        <Feather name="package" size={14} color={C.textSec} />
        <Text style={rev.rowLabel}>Dosagem</Text>
        <Text style={rev.rowValue}>{data.dose || '—'} {data.unit}</Text>
      </View>
      <View style={rev.row}>
        <Feather name="clock" size={14} color={C.textSec} />
        <Text style={rev.rowLabel}>Frequência</Text>
        <Text style={rev.rowValue}>{freq?.label || '—'}</Text>
      </View>
      {data.times.length > 0 && (
        <View style={rev.row}>
          <Feather name="bell" size={14} color={C.textSec} />
          <Text style={rev.rowLabel}>Horários</Text>
          <Text style={rev.rowValue}>{data.times.join(' · ')}</Text>
        </View>
      )}
      {data.isSos && (
        <View style={rev.sosBadge}>
          <Feather name="alert-circle" size={12} color={C.rose} />
          <Text style={rev.sosText}>Medicamento de Resgate (SOS)</Text>
        </View>
      )}
    </View>
  );
}
const rev = StyleSheet.create({
  card:     { backgroundColor: C.dim, borderRadius: 20, padding: 18, gap: 12 },
  header:   { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBg:   { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  name:     { fontSize: 18, fontWeight: '800', color: C.text, letterSpacing: -0.4 },
  type:     { fontSize: 13, color: C.textSec, marginTop: 2 },
  divider:  { height: 1, backgroundColor: C.border },
  row:      { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowLabel: { fontSize: 13, color: C.textSec, flex: 1 },
  rowValue: { fontSize: 13, fontWeight: '700', color: C.text },
  sosBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,45,85,0.08)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  sosText:  { fontSize: 12, fontWeight: '700', color: C.rose },
});

// ─── Estilos dos Passos ───────────────────────────────────────
const step = StyleSheet.create({
  centered:       { alignItems: 'center', paddingTop: 20 },
  bigInput:       { fontSize: 28, fontWeight: '700', color: C.text, textAlign: 'center', letterSpacing: -0.5, borderBottomWidth: 2, borderBottomColor: C.primary, paddingVertical: 12, width: '100%', marginBottom: 12 },
  hint:           { fontSize: 13, color: C.textSec },
  grid2:          { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  typeCard:       { width: (SW - 80) / 3, alignItems: 'center', padding: 16, backgroundColor: C.dim, borderRadius: 18, gap: 8, borderWidth: 2, borderColor: 'transparent' },
  typeCardActive: { borderColor: C.primary, backgroundColor: 'rgba(0,122,255,0.05)' },
  typeIcon:       { width: 52, height: 52, borderRadius: 16, backgroundColor: '#E5E5EA', alignItems: 'center', justifyContent: 'center' },
  typeLabel:      { fontSize: 12, color: C.textSec, textAlign: 'center', fontWeight: '600' },
  sectionLabel:   { fontSize: 13, fontWeight: '700', color: C.textSec, marginBottom: 12, marginTop: 4 },
  doseWrap:       { alignItems: 'center', gap: 24 },
  doseRow:        { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  doseInput:      { fontSize: 64, fontWeight: '900', color: C.text, letterSpacing: -2, textAlign: 'center', minWidth: 120 },
  doseLabel:      { fontSize: 24, fontWeight: '700', color: C.textSec },
  unitRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' },
  unitChip:       { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 22, backgroundColor: C.dim },
  unitChipActive: { backgroundColor: C.primary },
  unitText:       { fontSize: 14, fontWeight: '700', color: C.textSec },
  iconGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' },
  iconItem:       { width: 58, height: 58, borderRadius: 18, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  iconItemActive: { backgroundColor: C.primary, borderColor: C.primary },
  pillPreviewWrap:{ alignItems: 'center', paddingVertical: 20, gap: 10 },
  pillPreviewHint:{ fontSize: 12, color: C.textSec },
  freqList:       { gap: 10, marginBottom: 24 },
  freqItem:       { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: C.dim, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  freqItemActive: { borderColor: C.primary, backgroundColor: 'rgba(0,122,255,0.05)' },
  freqDot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: C.textSec },
  freqLabel:      { flex: 1, fontSize: 15, color: C.text },
  timeGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  timeChip:       { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: C.dim },
  timeChipActive: { backgroundColor: C.primary },
  timeText:       { fontSize: 13, fontWeight: '600', color: C.textSec },
  sosRow:         { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, backgroundColor: 'rgba(255,45,85,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,45,85,0.15)' },
  sosTitle:       { fontSize: 15, fontWeight: '700', color: C.text },
  sosSub:         { fontSize: 12, color: C.textSec, marginTop: 2 },
  toggle:         { width: 50, height: 30, borderRadius: 15, backgroundColor: '#E5E5EA', justifyContent: 'center', paddingHorizontal: 2 },
  toggleOn:       { backgroundColor: C.green },
  toggleThumb:    { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
  toggleThumbOn:  { transform: [{ translateX: 20 }] },
});

// ─── Wizard Principal ─────────────────────────────────────────
interface Props {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function MedicationWizard({ visible, onClose, onSaved }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<WizardData>(INITIAL_DATA);
  const [saving, setSaving] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const TOTAL_STEPS = 6;

  const handleChange = useCallback((key: keyof WizardData, value: any) => {
    setData(prev => ({ ...prev, [key]: value }));
  }, []);

  const animateStep = (nextStep: number) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    setCurrentStep(nextStep);
  };

  const handleNext = () => {
    // Validações por passo
    if (currentStep === 0 && !data.name.trim()) {
      Alert.alert('Campo obrigatório', 'Por favor, informe o nome do medicamento.');
      return;
    }
    if (currentStep === 2 && !data.dose.trim()) {
      Alert.alert('Campo obrigatório', 'Por favor, informe a dosagem.');
      return;
    }
    if (currentStep < TOTAL_STEPS - 1) {
      animateStep(currentStep + 1);
    } else {
      handleSave();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) animateStep(currentStep - 1);
    else handleClose();
  };

  const handleClose = () => {
    setCurrentStep(0);
    setData(INITIAL_DATA);
    onClose();
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Serializa metadados visuais em instructions
      const metadata = JSON.stringify({
        icon:       data.icon,
        colorLeft:  data.colorLeft,
        colorRight: data.colorRight,
        type:       data.type,
        times:      data.times,
        frequency:  data.frequency,
      });

      await medicationsService.createMedication({
        name:         data.name.trim(),
        dosage:       `${data.dose}${data.unit}`,
        instructions: metadata,
        isSos:        data.isSos,
        category:     data.isSos ? 'SOS' : 'ORAL',
      });

      Alert.alert('✅ Medicamento adicionado!', `${data.name} foi adicionado com sucesso.`);
      handleClose();
      onSaved();
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Não foi possível salvar o medicamento.';
      Alert.alert('Erro', msg);
    } finally {
      setSaving(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <Step0 data={data} onChange={handleChange} />;
      case 1: return <Step1 data={data} onChange={handleChange} />;
      case 2: return <Step2 data={data} onChange={handleChange} />;
      case 3: return <Step3 data={data} onChange={handleChange} />;
      case 4: return <Step4 data={data} onChange={handleChange} />;
      case 5:
        return (
          <ScrollView showsVerticalScrollIndicator={false}>
            <ReviewCard data={data} />
            <Step5 data={data} onChange={handleChange} />
          </ScrollView>
        );
      default: return null;
    }
  };

  const isLastStep = currentStep === TOTAL_STEPS - 1;
  const progress    = (currentStep + 1) / TOTAL_STEPS;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={wiz.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* ── Header ─────────────────────────────────── */}
          <View style={wiz.header}>
            <TouchableOpacity onPress={handleBack} style={wiz.headerBtn} hitSlop={{ top:12,bottom:12,left:12,right:12 }}>
              <View style={wiz.backCircle}>
                <Feather name={currentStep === 0 ? 'x' : 'chevron-left'} size={18} color={C.text} />
              </View>
            </TouchableOpacity>

            <View style={{ alignItems: 'center' }}>
              <Text style={wiz.stepCount}>{currentStep + 1} de {TOTAL_STEPS}</Text>
            </View>

            {/* Placeholder para alinhamento */}
            <View style={wiz.headerBtn} />
          </View>

          {/* ── Barra de Progresso ─────────────────────── */}
          <View style={wiz.progressTrack}>
            <Animated.View style={[wiz.progressFill, { width: `${progress * 100}%` }]} />
          </View>

          {/* ── Título do passo ────────────────────────── */}
          <Animated.View style={[wiz.titleBlock, { opacity: fadeAnim }]}>
            <Text style={wiz.stepTitle}>{STEPS[currentStep].title}</Text>
            <Text style={wiz.stepSub}>{STEPS[currentStep].subtitle}</Text>
          </Animated.View>

          {/* ── Conteúdo do passo ──────────────────────── */}
          <Animated.View style={[wiz.stepContent, { opacity: fadeAnim }]}>
            {renderStep()}
          </Animated.View>

          {/* ── Footer ─────────────────────────────────── */}
          <View style={wiz.footer}>
            <TouchableOpacity
              style={[wiz.nextBtn, saving && { opacity: 0.65 }]}
              onPress={handleNext}
              disabled={saving}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={isLastStep ? [C.green, '#25A244'] : [C.primary, '#0066CC']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={wiz.nextBtnGradient}
              >
                {saving
                  ? <ActivityIndicator color="#fff" />
                  : (
                    <>
                      <Text style={wiz.nextBtnText}>
                        {isLastStep ? 'Salvar Medicamento' : 'Próximo'}
                      </Text>
                      <Feather
                        name={isLastStep ? 'check' : 'arrow-right'}
                        size={18}
                        color="#fff"
                      />
                    </>
                  )
                }
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// ─── Estilos do Wizard ────────────────────────────────────────
const wiz = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: C.surface },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  headerBtn:       { width: 44, alignItems: 'flex-start' },
  backCircle:      { width: 36, height: 36, borderRadius: 18, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center' },
  stepCount:       { fontSize: 13, fontWeight: '600', color: C.textSec },
  progressTrack:   { height: 4, backgroundColor: C.dim, marginHorizontal: 20, borderRadius: 2, overflow: 'hidden', marginBottom: 24 },
  progressFill:    { height: '100%', backgroundColor: C.primary, borderRadius: 2 },
  titleBlock:      { paddingHorizontal: 24, marginBottom: 24 },
  stepTitle:       { fontSize: 26, fontWeight: '900', color: C.text, letterSpacing: -0.8, marginBottom: 4 },
  stepSub:         { fontSize: 14, color: C.textSec },
  stepContent:     { flex: 1, paddingHorizontal: 24 },
  footer:          { paddingHorizontal: 24, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 8 : 20 },
  nextBtn:         { borderRadius: 18, overflow: 'hidden', ...CARD_SHADOW },
  nextBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56 },
  nextBtnText:     { fontSize: 17, fontWeight: '700', color: '#fff' },
});
