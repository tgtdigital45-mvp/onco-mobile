import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions, Alert, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { cssInterop } from 'react-native-css-interop';

if (BlurView) cssInterop(BlurView, { className: 'style' });
if (LinearGradient) cssInterop(LinearGradient, { className: 'style' });
if (Svg) cssInterop(Svg, { className: 'style' });

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const { width: SW } = Dimensions.get('window');

// ─── Design Tokens ─────────────────────────────────────────────
const C = {
  bg:      '#F2F2F7',
  surface: '#FFFFFF',
  dim:     '#F7F7FC',
  primary: '#007AFF',
  blue:    '#0A84FF',
  teal:    '#5AC8FA',
  green:   '#34C759',
  orange:  '#FF9500',
  rose:    '#FF2D55',
  text:    '#1C1C1E',
  textSec: '#8E8E93',
  border:  'rgba(0,0,0,0.06)',
};
const SHADOW = {
  shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
} as const;

const WATER_GOAL  = 8;  // copos de 250ml
const WEIGHT_GOAL = 62; // kg

// ─── Anel de Água (SVG) ────────────────────────────────────────
function WaterRing({ cups, goal, size = 130 }: { cups: number; goal: number; size?: number }) {
  const r       = (size - 20) / 2;
  const circ    = 2 * Math.PI * r;
  const pct     = Math.min(cups / goal, 1);
  const dash    = circ * pct;
  const gap     = circ - dash;
  const center  = size / 2;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <SvgGrad id="waterGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={C.blue} />
          <Stop offset="1" stopColor={C.teal} />
        </SvgGrad>
      </Defs>
      {/* Track */}
      <Circle cx={center} cy={center} r={r} fill="none" stroke="rgba(0,122,255,0.12)" strokeWidth={12} />
      {/* Progress */}
      <Circle
        cx={center} cy={center} r={r} fill="none"
        stroke="url(#waterGrad)" strokeWidth={12}
        strokeDasharray={`${dash} ${gap}`}
        strokeDashoffset={circ / 4}
        strokeLinecap="round"
        rotation="-90" origin={`${center}, ${center}`}
      />
    </Svg>
  );
}

// ─── Card de Copo de Água ─────────────────────────────────────
function WaterCupButton({ filled, onPress }: { filled: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={wc.wrap}
      accessible={true}
      accessibilityLabel={`Copo de água ${filled ? 'cheio' : 'vazio'}`}
      accessibilityRole="button"
      accessibilityState={{ selected: filled }}
    >
      <View style={[wc.cup, filled && wc.cupFilled]}>
        {filled && (
          <LinearGradient colors={[C.blue, C.teal]} style={wc.fill} />
        )}
        <Feather name="droplet" size={16} color={filled ? '#fff' : C.textSec} />
      </View>
    </TouchableOpacity>
  );
}
const wc = StyleSheet.create({
  wrap:      { padding: 4 },
  cup:       { width: 44, height: 44, borderRadius: 12, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(0,122,255,0.15)' },
  cupFilled: { borderColor: C.blue },
  fill:      { ...StyleSheet.absoluteFillObject, opacity: 0.95 },
});

// ─── Cartão de Peso ────────────────────────────────────────────
const WEIGHT_LOG = [
  { date: '03/03', value: 63.2 },
  { date: '10/03', value: 62.8 },
  { date: '17/03', value: 62.4 },
  { date: '24/03', value: 62.1 },
  { date: '31/03', value: 61.8 },
  { date: '07/04', value: 62.0 },
];

function WeightCard() {
  const last  = WEIGHT_LOG[WEIGHT_LOG.length - 1];
  const first = WEIGHT_LOG[0];
  const delta = (last.value - first.value).toFixed(1);
  const isDown = parseFloat(delta) < 0;
  const pct  = (last.value / WEIGHT_GOAL) * 100;

  return (
    <View style={[wg.card, SHADOW]}>
      <BlurView intensity={12} tint="light" style={StyleSheet.absoluteFillObject} />
      <View style={wg.inner}>
        {/* Header */}
        <View style={wg.header}>
          <View>
            <Text style={wg.badge}>PESO CORPORAL</Text>
            <View style={wg.valueRow}>
              <Text style={wg.value}>{last.value}</Text>
              <Text style={wg.unit}>kg</Text>
            </View>
            <Text style={wg.goal}>Meta: {WEIGHT_GOAL} kg</Text>
          </View>
          <View style={[wg.deltaChip, { backgroundColor: isDown ? C.green + '20' : C.orange + '20' }]}>
            <Feather name={isDown ? 'trending-down' : 'trending-up'} size={14} color={isDown ? C.green : C.orange} />
            <Text style={[wg.deltaText, { color: isDown ? C.green : C.orange }]}>{delta} kg</Text>
          </View>
        </View>

        {/* Mini barra de progresso para a meta */}
        <View style={wg.track}>
          <View style={[wg.fill, { width: `${Math.min(pct, 100)}%` }]} />
        </View>
        <View style={wg.trackLabels}>
          <Text style={wg.trackText}>{first.date}</Text>
          <Text style={wg.trackText}>{last.date}</Text>
        </View>

        {/* Log simples */}
        <View style={wg.log}>
          {WEIGHT_LOG.slice(-4).map(entry => (
            <View key={entry.date} style={wg.logRow}>
              <Text style={wg.logDate}>{entry.date}</Text>
              <Text style={wg.logVal}>{entry.value} kg</Text>
            </View>
          ))}
        </View>

        {/* Botão de adicionar */}
        <TouchableOpacity
          style={wg.addBtn}
          onPress={() => Alert.alert('Em breve', 'Registo manual de peso em desenvolvimento.')}
        >
          <Feather name="plus" size={14} color={C.primary} />
          <Text style={wg.addText}>Registrar peso de hoje</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const wg = StyleSheet.create({
  card:        { borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.88)' },
  inner:       { padding: 18, gap: 14 },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  badge:       { fontSize: 10, fontWeight: '800', color: C.primary, letterSpacing: 0.8, marginBottom: 4 },
  valueRow:    { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  value:       { fontSize: 40, fontWeight: '900', color: C.text, letterSpacing: -1 },
  unit:        { fontSize: 16, fontWeight: '600', color: C.textSec, marginBottom: 6 },
  goal:        { fontSize: 12, color: C.textSec },
  deltaChip:   { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  deltaText:   { fontSize: 13, fontWeight: '800' },
  track:       { height: 6, backgroundColor: C.dim, borderRadius: 3, overflow: 'hidden' },
  fill:        { height: '100%', backgroundColor: C.primary, borderRadius: 3 },
  trackLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  trackText:   { fontSize: 10, color: C.textSec },
  log:         { backgroundColor: C.dim, borderRadius: 14, overflow: 'hidden' },
  logRow:      { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.04)' },
  logDate:     { fontSize: 13, color: C.textSec },
  logVal:      { fontSize: 13, fontWeight: '700', color: C.text },
  addBtn:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, backgroundColor: 'rgba(0,122,255,0.08)', borderRadius: 14 },
  addText:     { fontSize: 14, fontWeight: '700', color: C.primary },
});

// ─── Dicas de Nutrição Oncológica ─────────────────────────────
const TIPS = [
  { icon: 'zap',        color: '#F59E0B', title: 'Proteínas',     body: 'Prefira frango, peixe, ovos e leguminosas para manter a força muscular durante o tratamento.' },
  { icon: 'sun',        color: '#10B981', title: 'Vitamina D',    body: 'Expor-se ao sol por 15-20 min/dia ajuda na absorção de cálcio e saúde óssea.' },
  { icon: 'droplet',    color: '#3B82F6', title: 'Hidratação',    body: 'Beber água distribuidamente ao longo do dia reduz náuseas pós-quimioterapia.' },
  { icon: 'minus-circle', color: '#EF4444', title: 'Evite o Álcool', body: 'Álcool pode interferir na eficácia dos medicamentos e elevar o risco de náuseas.' },
];

function TipCard({ icon, color, title, body }: { icon: string; color: string; title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <TouchableOpacity onPress={() => setOpen(o => !o)} style={[tip.card, SHADOW]} activeOpacity={0.8}>
      <View style={tip.row}>
        <View style={[tip.icon, { backgroundColor: color + '18' }]}>
          <Feather name={icon as any} size={18} color={color} />
        </View>
        <Text style={tip.title}>{title}</Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={16} color={C.textSec} />
      </View>
      {open && <Text style={tip.body}>{body}</Text>}
    </TouchableOpacity>
  );
}
const tip = StyleSheet.create({
  card:  { backgroundColor: C.surface, borderRadius: 16, overflow: 'hidden', padding: 14 },
  row:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon:  { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: C.text },
  body:  { fontSize: 13, color: C.textSec, lineHeight: 20, marginTop: 12, paddingLeft: 48 },
});

// ─── Tela Principal ────────────────────────────────────────────
export default function NutricaoScreen() {
  const [cups, setCups]       = useState(3);
  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });
  const pct   = Math.round((cups / WATER_GOAL) * 100);

  const addCup    = () => setCups(c => Math.min(c + 1, WATER_GOAL));
  const removeCup = () => setCups(c => Math.max(c - 1, 0));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          {/* ── Título ──────────────────────────────── */}
          <View style={s.titleRow}>
            <View>
              <Text style={s.title}>Nutrição</Text>
              <Text style={s.subtitle} numberOfLines={1}>{today}</Text>
            </View>
          </View>

          {/* ── Card de Hidratação ───────────────────── */}
          <View style={[s.hydroCard, SHADOW]}>
            <BlurView intensity={14} tint="light" style={StyleSheet.absoluteFillObject} />
            <View style={s.hydroInner}>

              {/* Anel SVG + texto central */}
              <View style={s.hydroRingWrap}>
                <WaterRing cups={cups} goal={WATER_GOAL} size={130} />
                <View style={s.hydroCenter}>
                  <Text style={s.hydroNum}>{cups}</Text>
                  <Text style={s.hydroOf}>/{WATER_GOAL}</Text>
                  <Text style={s.hydroUnit}>copos</Text>
                </View>
              </View>

              {/* Info lateral */}
              <View style={s.hydroRight}>
                <Text style={s.hydroBadge}>HIDRATAÇÃO</Text>
                <Text style={s.hydroPct}>{pct}%<Text style={s.hydroPctSub}> da meta</Text></Text>
                <Text style={s.hydroMl}>{cups * 250} ml hoje</Text>
                <Text style={s.hydroGoalText}>meta: 2.000 ml</Text>

                {/* Controles */}
                <View style={s.hydroControls}>
                  <TouchableOpacity
                    onPress={removeCup}
                    style={[s.hydroBtn, { backgroundColor: C.dim }]}
                    accessible={true}
                    accessibilityLabel="Remover um copo de água"
                    accessibilityRole="button"
                  >
                    <Feather name="minus" size={18} color={C.textSec} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={addCup}
                    style={[s.hydroBtn, { backgroundColor: C.blue }]}
                    accessible={true}
                    accessibilityLabel="Adicionar um copo de água"
                    accessibilityRole="button"
                  >
                    <Feather name="plus" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Grid de copos visual */}
            <View style={s.cupsGrid}>
              {Array.from({ length: WATER_GOAL }, (_, i) => (
                <WaterCupButton
                  key={i}
                  filled={i < cups}
                  onPress={() => setCups(i < cups ? i : i + 1)}
                />
              ))}
            </View>

            {pct >= 100 && (
              <LinearGradient colors={[C.blue, C.teal]} style={s.hydroComplete}>
                <Feather name="award" size={16} color="#fff" />
                <Text style={s.hydroCompleteText}>Meta de hidratação atingida! 🎉</Text>
              </LinearGradient>
            )}
          </View>

          {/* ── Peso Corporal ────────────────────────── */}
          <View>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Peso Corporal</Text>
              <Text style={s.sectionCaption}>Últimos 30 dias</Text>
            </View>
            <WeightCard />
          </View>

          {/* ── Dicas de Nutrição ────────────────────── */}
          <View>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Dicas Oncológicas</Text>
            </View>
            <View style={s.tipsList}>
              {TIPS.map(t => <TipCard key={t.title} {...t} />)}
            </View>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────
const s = StyleSheet.create({
  scroll:       { paddingHorizontal: 20, paddingTop: 8, gap: 24 },
  titleRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 8 },
  title:        { fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 },
  subtitle:     { fontSize: 14, color: C.textSec, marginTop: 3, textTransform: 'capitalize' },

  hydroCard:    { borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.88)' },
  hydroInner:   { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 18 },
  hydroRingWrap:{ position: 'relative', alignItems: 'center', justifyContent: 'center' },
  hydroCenter:  { position: 'absolute', alignItems: 'center' },
  hydroNum:     { fontSize: 32, fontWeight: '900', color: C.blue, letterSpacing: -1 },
  hydroOf:      { fontSize: 14, color: C.textSec, fontWeight: '600', lineHeight: 14 },
  hydroUnit:    { fontSize: 11, color: C.textSec, marginTop: 2 },
  hydroRight:   { flex: 1, gap: 4 },
  hydroBadge:   { fontSize: 10, fontWeight: '800', color: C.blue, letterSpacing: 0.8 },
  hydroPct:     { fontSize: 28, fontWeight: '900', color: C.text, letterSpacing: -0.8 },
  hydroPctSub:  { fontSize: 13, fontWeight: '500', color: C.textSec },
  hydroMl:      { fontSize: 15, fontWeight: '700', color: C.text },
  hydroGoalText:{ fontSize: 12, color: C.textSec },
  hydroControls:{ flexDirection: 'row', gap: 10, marginTop: 8 },
  hydroBtn:     { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cupsGrid:     { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 14, paddingBottom: 14 },
  hydroComplete:{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  hydroCompleteText:{ fontSize: 13, fontWeight: '700', color: '#fff' },

  sectionHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  sectionCaption:{ fontSize: 13, color: C.textSec },
  tipsList:     { gap: 10 },
});
