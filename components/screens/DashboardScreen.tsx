import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { 
  cyclesService, 
  TreatmentCycle, 
  TREATMENT_LABELS 
} from '@/services/cyclesService';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, {
  Defs, RadialGradient, Stop, Rect,
  Circle as SvgCircle, G,
} from 'react-native-svg';
import { LineChart } from 'react-native-gifted-charts';
import { cssInterop } from 'react-native-css-interop';

// ─── Interoperabilidade NativeWind v4 ─────────────────────────
// Registramos componentes de terceiros para evitar erros de renderização/hijack
// cssInterop removido para gráficos para evitar conflitos de tipos
if (BlurView) cssInterop(BlurView, { className: 'style' });
if (LinearGradient) cssInterop(LinearGradient, { className: 'style' });
if (Svg) cssInterop(Svg, { className: 'style' });


// ─── Design Tokens ────────────────────────────────────────────
const C = {
  bg:          '#F2F2F7',
  surface:     '#FFFFFF',
  surfaceDim:  '#F7F7FC',
  primary:     '#007AFF',
  rose:        '#FF2D55',
  roseLight:   'rgba(255,45,85,0.10)',
  green:       '#34C759',
  greenLight:  '#EDF9F0',
  orange:      '#FF9500',
  orangeLight: '#FFF4E5',
  gray:        '#8E8E93',
  gray3:       '#C6C6C8',
  text:        '#1C1C1E',
  textSec:     '#8E8E93',
  border:      'rgba(0,0,0,0.05)',
  glass:       'rgba(255,255,255,0.82)',
};

const { width: SW, height: SH } = Dimensions.get('window');
const CARD_SHADOW = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.06,
  shadowRadius: 20,
  elevation: 4,
} as const;

// ─── Dados Simulados ──────────────────────────────────────────
const MEDS_INIT = [
  { id: '1', hora: '08:00', nome: 'Ondansetrona',   dose: '8mg · Com água',                taken: false },
  { id: '2', hora: '08:00', nome: 'Dexametasona',   dose: '4mg · Com alimento',            taken: false },
  { id: '3', hora: '12:00', nome: 'Metoclopramida', dose: '10mg · 30min antes do almoço', taken: true  },
];

// Formato exigido pelo gifted-charts
const FADIGA_CHART = [
  { value: 2 }, { value: 3 }, { value: 4 },
  { value: 3 }, { value: 5 }, { value: 4 }, { value: 3 },
];
const NAUSEA_CHART = [
  { value: 1 }, { value: 2 }, { value: 3 },
  { value: 5 }, { value: 4 }, { value: 3 }, { value: 2 },
];

const SOS_INFO = {
  clinica: '(11) 3456-7890',
  meds: [
    { nome: 'Ondansetrona', dose: '8mg',  obs: 'Para náusea intensa' },
    { nome: 'Dipirona',     dose: '1g',   obs: 'Febre acima de 38°C' },
    { nome: 'Lorazepam',    dose: '1mg',  obs: 'Crise de ansiedade' },
  ],
};

// Dados simulados: evolução do tumor ao longo do tratamento
const TUMOR_DATA = [
  { value: 28, label: 'Set' },
  { value: 25, label: 'Out' },
  { value: 22, label: 'Nov' },
  { value: 19, label: 'Dez' },
  { value: 16, label: 'Jan' },
  { value: 13, label: 'Fev' },
  { value: 11, label: 'Mar' },
];

// ─── TumorCard ────────────────────────────────────────────────
function TumorCard() {
  const chartWidth = SW - 80;
  const delta = TUMOR_DATA[TUMOR_DATA.length - 1].value - TUMOR_DATA[0].value;
  const pct   = Math.abs(Math.round((delta / TUMOR_DATA[0].value) * 100));

  return (
    <GlassCard padding={16}>
      {/* Header */}
      <View style={tc.header}>
        <View style={{ flex: 1 }}>
          <Text style={tc.badge}>PERFIL DO TUMOR</Text>
          <Text style={tc.title}>Nódulo Principal</Text>
          <Text style={tc.sub}>Carcinoma Ductal · 2.º Grau</Text>
        </View>
        <View style={tc.deltaChip}>
          <Feather name="trending-down" size={14} color={C.green} />
          <Text style={tc.deltaText}>−{pct}%</Text>
        </View>
      </View>

      {/* Métricas inline */}
      <View style={tc.metrics}>
        <View style={tc.metric}>
          <Text style={tc.metricLabel}>Diâmetro atual</Text>
          <Text style={tc.metricValue}>11<Text style={tc.metricUnit}> mm</Text></Text>
        </View>
        <View style={tc.sep} />
        <View style={tc.metric}>
          <Text style={tc.metricLabel}>Redução total</Text>
          <Text style={[tc.metricValue, { color: C.green }]}>17<Text style={tc.metricUnit}> mm</Text></Text>
        </View>
        <View style={tc.sep} />
        <View style={tc.metric}>
          <Text style={tc.metricLabel}>Último exame</Text>
          <Text style={tc.metricValue}>Mar/25</Text>
        </View>
      </View>

      {/* Gráfico de área – evolução do diâmetro */}
      <LineChart
        areaChart
        data={TUMOR_DATA}
        width={chartWidth}
        height={80}
        curved
        thickness={2.5}
        color={C.green}
        startFillColor="rgba(52,199,89,0.25)"
        endFillColor="rgba(52,199,89,0)"
        hideRules
        hideYAxisText
        hideAxesAndRules
        hideDataPoints={false}
        dataPointsColor={C.green}
        dataPointsRadius={3}
        initialSpacing={8}
        endSpacing={8}
        adjustToWidth
        showValuesAsDataPointsText
        textFontSize={10}
        textColor={C.text}
        textShiftY={-12}
      />
    </GlassCard>
  );
}

const tc = StyleSheet.create({
  header:      { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  badge:       { fontSize: 10, fontWeight: '800', color: C.green, letterSpacing: 0.8, marginBottom: 4 },
  title:       { fontSize: 17, fontWeight: '800', color: C.text, letterSpacing: -0.4 },
  sub:         { fontSize: 12, color: C.textSec, marginTop: 2 },
  deltaChip:   { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.greenLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  deltaText:   { fontSize: 13, fontWeight: '800', color: C.green },
  metrics:     { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  metric:      { flex: 1, alignItems: 'center' },
  metricLabel: { fontSize: 10, fontWeight: '600', color: C.textSec, marginBottom: 4 },
  metricValue: { fontSize: 18, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  metricUnit:  { fontSize: 11, fontWeight: '500', color: C.textSec },
  sep:         { width: 1, height: 36, backgroundColor: C.border },
});



// ─── 1. MeshBackground ───────────────────────────────────────
/**
 * Fundo com gradientes radiais coloridos ultra-suaves.
 * Usa SVG RadialGradient para simular o mesh gradient do iOS.
 */
function MeshBackground() {
  return (
    <Svg
      width={SW}
      height={SH}
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
    >
      <Defs>
        {/* Rosa — canto superior esquerdo */}
        <RadialGradient id="g1" cx="15%" cy="12%" r="45%">
          <Stop offset="0%" stopColor="#FF2D55" stopOpacity="0.14" />
          <Stop offset="100%" stopColor="#FF2D55" stopOpacity="0" />
        </RadialGradient>
        {/* Laranja — centro direito */}
        <RadialGradient id="g2" cx="85%" cy="30%" r="40%">
          <Stop offset="0%" stopColor="#FF9500" stopOpacity="0.10" />
          <Stop offset="100%" stopColor="#FF9500" stopOpacity="0" />
        </RadialGradient>
        {/* Azul — inferior esquerdo */}
        <RadialGradient id="g3" cx="10%" cy="70%" r="40%">
          <Stop offset="0%" stopColor="#007AFF" stopOpacity="0.09" />
          <Stop offset="100%" stopColor="#007AFF" stopOpacity="0" />
        </RadialGradient>
        {/* Verde — inferior direito */}
        <RadialGradient id="g4" cx="88%" cy="80%" r="35%">
          <Stop offset="0%" stopColor="#34C759" stopOpacity="0.08" />
          <Stop offset="100%" stopColor="#34C759" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Base */}
      <Rect width={SW} height={SH} fill="#F2F2F7" />
      {/* Blobs */}
      <Rect width={SW} height={SH} fill="url(#g1)" />
      <Rect width={SW} height={SH} fill="url(#g2)" />
      <Rect width={SW} height={SH} fill="url(#g3)" />
      <Rect width={SW} height={SH} fill="url(#g4)" />
    </Svg>
  );
}

// ─── 2. Anel SVG de Progresso ─────────────────────────────────
function ProgressRing({
  progress,   // 0..1
  size = 90,
  strokeWidth = 10,
  color = C.rose,
  bgColor = 'rgba(0,0,0,0.07)',
  children,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  bgColor?: string;
  children?: React.ReactNode;
}) {
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(Math.max(progress, 0), 1));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={size}
        height={size}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      >
        <G rotation="-90" origin={`${cx},${cx}`}>
          {/* Trilha */}
          <SvgCircle
            cx={cx} cy={cx} r={r}
            stroke={bgColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progresso */}
          <SvgCircle
            cx={cx} cy={cx} r={r}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circ} ${circ}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </G>
      </Svg>
      {children}
    </View>
  );
}

// ─── 3. Card Glass ────────────────────────────────────────────
function GlassCard({
  children,
  style,
  padding = 18,
}: {
  children: React.ReactNode;
  style?: object;
  padding?: number;
}) {
  return (
    <View style={[card.wrap, CARD_SHADOW, style]}>
      <BlurView intensity={18} tint="light" style={[StyleSheet.absoluteFillObject, { borderRadius: 24 }]} />
      <View style={[card.inner, { padding }]}>{children}</View>
    </View>
  );
}

const card = StyleSheet.create({
  wrap:  { borderRadius: 24, overflow: 'hidden', backgroundColor: C.glass },
  inner: { borderRadius: 24 },
});

// ─── 4. Medicamento Card ──────────────────────────────────────
function MedCard({
  med,
  onTake,
}: {
  med: typeof MEDS_INIT[number];
  onTake: (id: string) => void;
}) {
  return (
    <View style={[mc.card, CARD_SHADOW, med.taken && mc.taken]}>
      <BlurView intensity={15} tint="light" style={StyleSheet.absoluteFillObject} />
      {/* Conteúdo */}
      <View style={mc.inner}>
        <View style={mc.timeChip}>
          <Text style={mc.timeText}>{med.hora}</Text>
        </View>
        <View style={mc.info}>
          <Text style={[mc.nome, med.taken && mc.done]}>{med.nome}</Text>
          <Text style={mc.dose}>{med.dose}</Text>
        </View>
        <TouchableOpacity
          style={[mc.btn, med.taken ? mc.btnDone : mc.btnActive]}
          onPress={() => !med.taken && onTake(med.id)}
          activeOpacity={med.taken ? 1 : 0.75}
        >
          {med.taken
            ? <Feather name="check" size={15} color={C.green} />
            : <Text style={mc.btnLabel}>Tomar</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const mc = StyleSheet.create({
  card:      { borderRadius: 20, overflow: 'hidden', backgroundColor: C.glass, marginBottom: 8 },
  taken:     { opacity: 0.6 },
  inner:     { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  timeChip:  { backgroundColor: 'rgba(0,122,255,0.10)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  timeText:  { fontSize: 12, fontWeight: '700', color: C.primary },
  info:      { flex: 1 },
  nome:      { fontSize: 15, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  done:      { textDecorationLine: 'line-through', color: C.gray },
  dose:      { fontSize: 12, color: C.textSec, marginTop: 2 },
  btn:       { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20 },
  btnActive: { backgroundColor: C.green },
  btnDone:   { width: 34, height: 34, borderRadius: 17, backgroundColor: C.greenLight, paddingHorizontal: 0, alignItems: 'center', justifyContent: 'center' },
  btnLabel:  { fontSize: 13, fontWeight: '700', color: '#fff' },
});

// ─── 5. Modal SOS ─────────────────────────────────────────────
function SOSModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={sos.safe}>
        {/* Header */}
        <View style={sos.header}>
          <LinearGradient colors={['#FF2D55', '#FF6B35']} style={sos.icon}>
            <Feather name="alert-triangle" size={26} color="#fff" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={sos.title}>Pronto-Atendimento</Text>
            <Text style={sos.sub}>Protocolo de emergência oncológica</Text>
          </View>
          <TouchableOpacity onPress={onClose} hitSlop={{ top:12,bottom:12,left:12,right:12 }}>
            <View style={sos.closeBtn}><Feather name="x" size={16} color={C.text} /></View>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48, gap: 14 }}>
          {/* Ligar */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => Alert.alert('Ligando para a clínica', SOS_INFO.clinica)}
          >
            <LinearGradient
              colors={['#FF2D55','#FF6B35']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={sos.callBtn}
            >
              <Feather name="phone" size={20} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={sos.callLabel}>Ligar para a Clínica</Text>
                <Text style={sos.callNum}>{SOS_INFO.clinica}</Text>
              </View>
              <Feather name="chevron-right" size={18} color="rgba(255,255,255,0.7)" />
            </LinearGradient>
          </TouchableOpacity>

          <Text style={sos.sTitle}>Medicamentos de Emergência</Text>
          {SOS_INFO.meds.map((m, i) => (
            <View key={i} style={sos.medCard}>
              <View style={sos.medDot} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={sos.medName}>{m.nome}</Text>
                  <View style={sos.dBadge}><Text style={sos.dText}>{m.dose}</Text></View>
                </View>
                <Text style={sos.medObs}>{m.obs}</Text>
              </View>
            </View>
          ))}

          <View style={sos.warn}>
            <Feather name="alert-circle" size={16} color={C.orange} />
            <Text style={sos.warnText}>
              Febre ≥ 38°C, vômito persistente ou dor severa → vá imediatamente à UPA.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const sos = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: C.surface },
  header:   { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, paddingBottom: 18 },
  icon:     { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  title:    { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  sub:      { fontSize: 12, color: C.textSec, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.surfaceDim, alignItems: 'center', justifyContent: 'center' },
  callBtn:  { borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  callLabel:{ fontSize: 16, fontWeight: '700', color: '#fff', flex: 1 },
  callNum:  { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  sTitle:   { fontSize: 17, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  medCard:  { backgroundColor: C.surfaceDim, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12 },
  medDot:   { width: 8, height: 8, borderRadius: 4, backgroundColor: C.rose, marginTop: 4 },
  medName:  { fontSize: 15, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
  dBadge:   { backgroundColor: C.roseLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  dText:    { fontSize: 11, fontWeight: '700', color: C.rose },
  medObs:   { fontSize: 13, color: C.textSec, marginTop: 3, lineHeight: 18 },
  warn:     { backgroundColor: '#FFF4E5', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  warnText: { fontSize: 13, color: '#7A4800', lineHeight: 18, flex: 1 },
});

// ─── Helpers de Seção ─────────────────────────────────────────
function SectionHeader({
  title, caption, action, onAction,
}: {
  title: string; caption?: string; action?: string; onAction?: () => void;
}) {
  return (
    <View style={sh.row}>
      <View>
        <Text style={sh.title}>{title}</Text>
        {caption && <Text style={sh.caption}>{caption}</Text>}
      </View>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={sh.action}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
const sh = StyleSheet.create({
  row:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 },
  title:   { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  caption: { fontSize: 12, color: C.textSec, marginTop: 2 },
  action:  { fontSize: 14, fontWeight: '600', color: C.primary },
});

// ─── Tela Principal ───────────────────────────────────────────
export default function DashboardScreen() {
  const [meds, setMeds] = useState(MEDS_INIT);
  const [sosVisible, setSosVisible] = useState(false);
  const [activeCycles, setActiveCycles] = useState<TreatmentCycle[]>([]);

  const loadData = useCallback(async () => {
    try {
      const data = await cyclesService.getCycles();
      setActiveCycles(data.filter(c => c.isActive));
    } catch (e) {
      console.error("Dashboard error:", e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleTake = useCallback((id: string) => {
    setMeds(prev => prev.map(m => m.id === id ? { ...m, taken: true } : m));
  }, []);

  const pendentes  = meds.filter(m => !m.taken).length;
  const chartWidth = (SW - 56) / 2 - 8; // metade do conteúdo

  return (
    <View style={{ flex: 1 }}>
      {/* ── Mesh Gradient Background ──────────────────── */}
      <MeshBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
        >

          {/* ─────────────────────────────────────────────
              CABEÇALHO
          ───────────────────────────────────────────── */}
          <View style={s.header}>
            <View>
              <Text style={s.greeting}>Bom dia,</Text>
              <Text style={s.name}>Gabriela</Text>
            </View>
            <View style={s.avatarWrap}>
              <LinearGradient colors={['#FF2D55','#FF6B35']} style={s.avatar}>
                <Text style={s.avatarLetter}>G</Text>
              </LinearGradient>
            </View>
          </View>

          {/* ─────────────────────────────────────────────
              STATUS DO CICLO — Dinâmico
          ───────────────────────────────────────────── */}
          {activeCycles.length === 0 ? (
            <GlassCard style={{ marginBottom: 0 }}>
              <View style={cycle.pill}>
                <View style={[cycle.dot, { backgroundColor: C.gray }]} />
                <Text style={[cycle.pillText, { color: C.gray }]}>Nenhum tratamento ativo</Text>
              </View>
              <Text style={{ fontSize: 13, color: C.textSec, textAlign: 'center', marginVertical: 10 }}>
                Adicione um novo ciclo na aba Explorar.
              </Text>
            </GlassCard>
          ) : (
            activeCycles.map((c, idx) => {
              // Cálculo de progresso: se temos sessões, usamos sessões. Caso contrário, usamos dias.
              const hasSessions = c.currentSession != null && c.totalSessions != null;
              const progress = hasSessions 
                ? (c.currentSession! / c.totalSessions!) 
                : (c.daysElapsed / c.cycleDuration);
              
              const progressPct = Math.round(progress * 100);

              // Cálculo de dias para próxima infusão
              let nextInfusionText = "Não agendada";
              if (c.nextInfusionDate) {
                const diff = new Date(c.nextInfusionDate).getTime() - new Date().getTime();
                const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
                nextInfusionText = days <= 0 ? "Hoje" : `em ${days}d`;
              }

              return (
                <GlassCard key={c.id} style={{ marginBottom: idx === activeCycles.length - 1 ? 0 : 12 }}>
                  {/* Pill */}
                  <View style={cycle.pill}>
                    <View style={cycle.dot} />
                    <Text style={cycle.pillText}>{TREATMENT_LABELS[c.type]}</Text>
                  </View>

                  <View style={cycle.ringRow}>
                    <ProgressRing
                      progress={progress}
                      size={94}
                      strokeWidth={10}
                      color={C.rose}
                    >
                      <View style={{ alignItems: 'center' }}>
                        <Text style={cycle.ringVal}>{progressPct}%</Text>
                        <Text style={cycle.ringLbl}>{hasSessions ? 'sessões' : 'ciclo'}</Text>
                      </View>
                    </ProgressRing>

                    <View style={cycle.statsCol}>
                      <View style={cycle.statRow}>
                        <Text style={cycle.statLabel}>Dia atual</Text>
                        <Text style={cycle.statValue}>{c.currentCycleDay} / {c.cycleDuration}</Text>
                      </View>
                      <View style={cycle.divider} />
                      <View style={cycle.statRow}>
                        <Text style={cycle.statLabel}>Sessões</Text>
                        <Text style={cycle.statValue}>
                          {c.currentSession ?? '?'} / {c.totalSessions ?? '?'}
                        </Text>
                      </View>
                      <View style={cycle.divider} />
                      <View style={cycle.statRow}>
                        <Text style={cycle.statLabel}>Próxima infusão</Text>
                        <Text style={[cycle.statValue, { color: C.rose }]}>{nextInfusionText}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Barra de Progresso */}
                  <View style={cycle.track}>
                    <LinearGradient
                      colors={[C.rose, '#FF6B35']}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[cycle.fill, { width: `${progress * 100}%` }]}
                    />
                  </View>
                  {c.endDate && (
                    <Text style={cycle.trackLabel}>
                      Fim em {new Date(c.endDate).toLocaleDateString("pt-BR", { day: 'numeric', month: 'long' })}
                    </Text>
                  )}
                </GlassCard>
              );
            })
          )}

          {/* ─────────────────────────────────────────────
              ROTINA DE HOJE
          ───────────────────────────────────────────── */}
          <View>
            <SectionHeader
              title="Rotina de Hoje"
              caption={pendentes > 0 ? `${pendentes} medicamentos pendentes` : 'Tudo em dia ✓'}
            />
            {meds.map(m => <MedCard key={m.id} med={m} onTake={handleTake} />)}
          </View>

          {/* ─────────────────────────────────────────────
              BEM-ESTAR RECENTE — Gifted Charts Curvos
          ───────────────────────────────────────────── */}
          <View>
            <SectionHeader title="Bem-Estar Recente" caption="Últimos 7 dias" />
            <View style={wc.row}>
              {/* Fadiga */}
              <GlassCard style={{ flex: 1 }} padding={14}>
                <Text style={wc.label}>Fadiga</Text>
                <Text style={[wc.score, { color: C.orange }]}>3<Text style={wc.unit}>/10</Text></Text>
                <LineChart
                  data={FADIGA_CHART}
                  width={chartWidth}
                  height={60}
                  curved
                  thickness={3}
                  color={C.orange}
                  hideRules
                  hideYAxisText
                  hideAxesAndRules
                  hideDataPoints
                  areaChart
                  startFillColor="rgba(255,149,0,0.30)"
                  endFillColor="rgba(255,149,0,0)"
                  initialSpacing={4}
                  endSpacing={4}
                  adjustToWidth
                />
              </GlassCard>

              {/* Náusea */}
              <GlassCard style={{ flex: 1 }} padding={14}>
                <Text style={wc.label}>Náusea</Text>
                <Text style={[wc.score, { color: C.rose }]}>2<Text style={wc.unit}>/10</Text></Text>
                <LineChart
                  data={NAUSEA_CHART}
                  width={chartWidth}
                  height={60}
                  curved
                  thickness={3}
                  color={C.rose}
                  hideRules
                  hideYAxisText
                  hideAxesAndRules
                  hideDataPoints
                  areaChart
                  startFillColor="rgba(255,45,85,0.28)"
                  endFillColor="rgba(255,45,85,0)"
                  initialSpacing={4}
                  endSpacing={4}
                  adjustToWidth
                />
              </GlassCard>
            </View>
          </View>

          {/* ─────────────────────────────────────────────
              PERFIL DO TUMOR — AreaChart evolução
          ───────────────────────────────────────────── */}
          <View>
            <SectionHeader title="Perfil do Tumor" caption="Evolução do diâmetro (mm)" />
            <TumorCard />
          </View>

          {/* ─────────────────────────────────────────────
              PRÓXIMOS PASSOS
          ───────────────────────────────────────────── */}
          <View>
            <SectionHeader title="Próximos Passos" action="Ver todos" />
            <GlassCard padding={16}>
              <View style={ag.row}>
                <LinearGradient colors={['#007AFF','#5AC8FA']} style={ag.icon}>
                  <Feather name="calendar" size={22} color="#fff" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={ag.title}>Consulta Oncológica</Text>
                  <Text style={ag.doc}>Dr. Felipe Silva</Text>
                  <View style={ag.meta}>
                    <View style={[ag.chip, { backgroundColor: 'rgba(0,122,255,0.10)' }]}>
                      <Feather name="clock" size={10} color={C.primary} />
                      <Text style={[ag.chipText, { color: C.primary }]}>Amanhã · 10:30</Text>
                    </View>
                    <View style={[ag.chip, { backgroundColor: C.surfaceDim }]}>
                      <Feather name="map-pin" size={10} color={C.gray} />
                      <Text style={[ag.chipText, { color: C.gray }]}>Onco Centro SP</Text>
                    </View>
                  </View>
                </View>
                <Feather name="chevron-right" size={18} color={C.gray3} />
              </View>
            </GlassCard>
          </View>

          {/* ─────────────────────────────────────────────
              AÇÕES RÁPIDAS + SOS
          ───────────────────────────────────────────── */}
          <View>
            <SectionHeader title="Ações Rápidas" />
            <View style={qa.row}>
              {/* Registrar Sintoma */}
              <TouchableOpacity style={qa.item} activeOpacity={0.7}>
                <View style={[qa.circle, { backgroundColor: 'rgba(255,45,85,0.10)' }]}>
                  <Feather name="activity" size={24} color={C.rose} />
                </View>
                <Text style={qa.label}>Registrar{'\n'}Sintoma</Text>
              </TouchableOpacity>

              {/* Ver Exames */}
              <TouchableOpacity style={qa.item} activeOpacity={0.7}>
                <View style={[qa.circle, { backgroundColor: 'rgba(0,122,255,0.10)' }]}>
                  <Feather name="file-text" size={24} color={C.primary} />
                </View>
                <Text style={qa.label}>Ver{'\n'}Exames</Text>
              </TouchableOpacity>

              {/* SOS */}
              <TouchableOpacity style={qa.item} onPress={() => setSosVisible(true)} activeOpacity={0.75}>
                <LinearGradient
                  colors={['#FF2D55', '#FF6B35']}
                  style={[qa.circle, qa.sos]}
                >
                  <Feather name="alert-triangle" size={24} color="#fff" />
                </LinearGradient>
                <Text style={[qa.label, { color: C.rose, fontWeight: '700' }]}>
                  SOS{'\n'}Emergência
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Espaçamento para a CurvedTabBar flutuante */}
          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Modal SOS */}
      <SOSModal visible={sosVisible} onClose={() => setSosVisible(false)} />
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────
const s = StyleSheet.create({
  scroll:       { paddingHorizontal: 20, paddingTop: 8, gap: 28 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting:     { fontSize: 16, fontWeight: '500', color: C.textSec },
  name:         { fontSize: 34, fontWeight: '900', color: C.text, letterSpacing: -1.2, marginTop: 2 },
  avatarWrap:   { borderRadius: 22, overflow: 'hidden', ...CARD_SHADOW },
  avatar:       { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontSize: 18, fontWeight: '800', color: '#fff' },
});

const cycle = StyleSheet.create({
  pill:      { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: C.roseLight, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 16 },
  dot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: C.rose },
  pillText:  { fontSize: 12, fontWeight: '700', color: C.rose },
  ringRow:   { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 18 },
  ringVal:   { fontSize: 20, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  ringLbl:   { fontSize: 10, color: C.textSec, fontWeight: '600' },
  statsCol:  { flex: 1, gap: 8 },
  statRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { fontSize: 13, color: C.textSec },
  statValue: { fontSize: 14, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  divider:   { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(0,0,0,0.07)' },
  track:     { height: 6, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  fill:      { height: '100%', borderRadius: 3 },
  trackLabel:{ fontSize: 11, color: C.textSec, textAlign: 'center' },
});

const wc = StyleSheet.create({
  row:   { flexDirection: 'row', gap: 12 },
  label: { fontSize: 12, fontWeight: '600', color: C.textSec, marginBottom: 2 },
  score: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5, marginBottom: 8 },
  unit:  { fontSize: 12, fontWeight: '500', color: C.textSec },
});

const ag = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon:     { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  title:    { fontSize: 16, fontWeight: '800', color: C.text, letterSpacing: -0.4 },
  doc:      { fontSize: 13, color: C.textSec, marginTop: 2 },
  meta:     { flexDirection: 'row', gap: 8, marginTop: 8 },
  chip:     { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  chipText: { fontSize: 11, fontWeight: '600' },
});

const qa = StyleSheet.create({
  row:    { flexDirection: 'row', justifyContent: 'space-around' },
  item:   { alignItems: 'center', gap: 8 },
  circle: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center',
            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
  sos:    { shadowColor: C.rose, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  label:  { fontSize: 12, fontWeight: '600', color: C.text, textAlign: 'center', lineHeight: 16 },
});
