import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Share, Dimensions, StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LineChart } from "react-native-gifted-charts";
import * as WebBrowser from "expo-web-browser";
import { examsService, ExamWithSummary } from "@/services/examsService";
import { useAppStore } from "@/store/useAppStore";

const { width: SW } = Dimensions.get("window");

const C = {
  bg:      '#F2F2F7',
  surface: '#FFFFFF',
  dim:     '#F7F7FC',
  primary: '#007AFF',
  rose:    '#FF2D55',
  green:   '#34C759',
  purple:  '#A855F7',
  text:    '#1C1C1E',
  textSec: '#8E8E93',
  border:  'rgba(0,0,0,0.06)',
};
const SHADOW = {
  shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
} as const;

const CATEGORIES: Record<string, { icon: string; color: string }> = {
  Laboratorial: { icon: 'droplet',   color: '#3B82F6' },
  Imagem:       { icon: 'image',     color: '#8B5CF6' },
  Receita:      { icon: 'file-text', color: '#10B981' },
  Laudo:        { icon: 'clipboard', color: '#F59E0B' },
  Patologia:    { icon: 'activity',  color: '#EF4444' },
  Outros:       { icon: 'folder',    color: '#6B7280' },
};

// ── Metric Card ────────────────────────────────────────────────
function MetricCard({
  metric, exam, allExams,
}: { metric: { label: string; value: string; unit: string }; exam: ExamWithSummary; allExams: ExamWithSummary[] }) {
  const history = allExams
    .filter(e => e.aiSummary?.metrics?.some(m => m.label.toLowerCase() === metric.label.toLowerCase()))
    .map(e => {
      const m = e.aiSummary?.metrics?.find(m => m.label.toLowerCase() === metric.label.toLowerCase());
      return { date: e.date, value: parseFloat((m?.value || '0').replace(',', '.')) };
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-6);

  const hasHistory = history.length > 1;
  const val = parseFloat(metric.value.replace(',', '.'));

  return (
    <View style={[mc.card, SHADOW]}>
      <View style={mc.header}>
        <View style={{ flex: 1 }}>
          <Text style={mc.label}>{metric.label}</Text>
          <View style={mc.valueRow}>
            <Text style={mc.value}>{metric.value}</Text>
            <Text style={mc.unit}>{metric.unit}</Text>
          </View>
        </View>
        {hasHistory && (
          <View style={mc.trend}>
            {(() => {
              const delta = history[history.length - 1].value - history[0].value;
              return (
                <Feather
                  name={delta > 0 ? 'trending-up' : delta < 0 ? 'trending-down' : 'minus'}
                  size={18}
                  color={delta > 0 ? C.rose : delta < 0 ? C.green : C.textSec}
                />
              );
            })()}
          </View>
        )}
      </View>

      {hasHistory ? (
        <LineChart
          data={history.map(h => ({ value: isNaN(h.value) ? 0 : h.value, label: format(parseISO(h.date), 'MMM', { locale: ptBR }) }))}
          width={SW - 80}
          height={70}
          curved
          thickness={2.5}
          color={C.primary}
          hideRules
          hideYAxisText
          hideAxesAndRules
          hideDataPoints={false}
          dataPointsColor={C.primary}
          dataPointsRadius={3}
          areaChart
          startFillColor="rgba(0,122,255,0.22)"
          endFillColor="rgba(0,122,255,0)"
          initialSpacing={8}
          endSpacing={8}
          adjustToWidth
        />
      ) : (
        <View style={mc.noHistory}>
          <Text style={mc.noHistoryText}>Histórico insuficiente · adicione mais exames</Text>
        </View>
      )}
    </View>
  );
}

const mc = StyleSheet.create({
  card:      { backgroundColor: C.surface, borderRadius: 20, padding: 16, gap: 14 },
  header:    { flexDirection: 'row', alignItems: 'flex-start' },
  label:     { fontSize: 12, fontWeight: '700', color: C.textSec, marginBottom: 4 },
  valueRow:  { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  value:     { fontSize: 28, fontWeight: '900', color: C.primary, letterSpacing: -0.5 },
  unit:      { fontSize: 13, color: C.textSec, fontWeight: '500' },
  trend:     { width: 36, height: 36, borderRadius: 18, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center' },
  noHistory: { backgroundColor: C.dim, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  noHistoryText:{ fontSize: 12, color: C.textSec, fontStyle: 'italic' },
});

// ── Tela Principal ─────────────────────────────────────────────
export default function ExameDetalhesScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { exams, syncExams } = useAppStore();
  const [exam, setExam] = useState<ExamWithSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const found = exams?.find(e => e.id === id);
    if (found) { setExam(found); setLoading(false); }
    else loadExam();
  }, [id, exams]);

  const loadExam = async () => {
    try {
      const data = await examsService.getExam(id as string);
      setExam(data);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar o exame.");
      router.back();
    } finally { setLoading(false); }
  };

  const handleShare = async () => {
    if (!exam) return;
    try {
      setActionLoading(true);
      const url = await examsService.getExamShareUrl(exam.id);
      const msg = `📋 *Aura IA – Resumo de Exame*\n\n*${exam.title}*\n${exam.category} · ${format(parseISO(exam.date), "dd/MM/yyyy")}\n\n${exam.aiSummary?.simplifiedSummary || ''}\n\n🔗 ${url}`;
      await Share.share({ message: msg });
    } catch { Alert.alert("Erro", "Não foi possível compartilhar."); }
    finally { setActionLoading(false); }
  };

  const handleViewDoc = async () => {
    if (!exam) return;
    try {
      setActionLoading(true);
      const url = await examsService.getExamViewUrl(exam.id);
      await WebBrowser.openBrowserAsync(url, { toolbarColor: '#F8F9FF' });
    } catch { Alert.alert("Erro", "Falha ao carregar documento."); }
    finally { setActionLoading(false); }
  };

  const handleDelete = () => {
    if (!exam) return;
    Alert.alert("Excluir Exame", "Esta ação é permanente e não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: async () => {
        try {
          setActionLoading(true);
          await examsService.deleteExam(exam.id);
          await syncExams();
          router.back();
        } catch { Alert.alert("Erro", "Não foi possível excluir."); }
        finally { setActionLoading(false); }
      }},
    ]);
  };

  if (loading || !exam) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  const cat = CATEGORIES[exam.category] || CATEGORIES['Outros'];
  const metrics = exam.aiSummary?.metrics || [];
  const alerts  = exam.aiSummary?.alerts  || [];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* ── Navbar ──────────────────────────────────── */}
      <SafeAreaView style={s.nav} edges={['top']}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Feather name="chevron-left" size={22} color={C.primary} />
          <Text style={s.backText}>Exames</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleShare} disabled={actionLoading}>
          <Feather name="share" size={22} color={C.primary} />
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── Hero ──────────────────────────────────── */}
        <View style={s.hero}>
          <LinearGradient colors={[cat.color, cat.color + 'AA']} style={s.heroIcon}>
            <Feather name={cat.icon as any} size={32} color="#fff" />
          </LinearGradient>
          <Text style={s.heroTitle}>{exam.title}</Text>
          <View style={[s.heroCatChip, { backgroundColor: cat.color + '18' }]}>
            <Text style={[s.heroCatText, { color: cat.color }]}>{exam.category}</Text>
          </View>
          <Text style={s.heroDate}>
            {format(parseISO(exam.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </Text>
        </View>

        {/* ── Info Card ─────────────────────────────── */}
        <View style={[s.card, SHADOW]}>
          {exam.aiSummary?.doctor && (
            <>
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Médico</Text>
                <Text style={s.infoValue}>{exam.aiSummary.doctor}</Text>
              </View>
              <View style={s.divider} />
            </>
          )}
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Data do exame</Text>
            <Text style={s.infoValue}>{format(parseISO(exam.date), "dd/MM/yyyy")}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Categoria</Text>
            <Text style={[s.infoValue, { color: cat.color }]}>{exam.category}</Text>
          </View>
        </View>

        {/* ── Alertas IA ────────────────────────────── */}
        {alerts.length > 0 && (
          <View style={s.alertCard}>
            <View style={s.alertHeader}>
              <Feather name="alert-triangle" size={14} color="#D97706" />
              <Text style={s.alertTitle}>Atenção da IA</Text>
            </View>
            {alerts.map((a, i) => <Text key={i} style={s.alertLine}>• {a}</Text>)}
          </View>
        )}

        {/* ── Resumo IA ─────────────────────────────── */}
        {exam.aiSummary?.simplifiedSummary && (
          <View>
            <Text style={s.sectionTitle}>Análise da IA</Text>
            <View style={[s.summaryCard, SHADOW]}>
              <LinearGradient colors={['rgba(124,58,237,0.08)', 'rgba(168,85,247,0.04)']} style={s.summaryGrad}>
                <View style={s.summaryBadge}>
                  <Feather name="zap" size={11} color={C.purple} />
                  <Text style={s.summaryBadgeText}>RESUMO IA</Text>
                </View>
                <Text style={s.summaryText}>"{exam.aiSummary.simplifiedSummary}"</Text>
              </LinearGradient>
            </View>
          </View>
        )}

        {/* ── Métricas ──────────────────────────────── */}
        {metrics.length > 0 && (
          <View style={{ gap: 12 }}>
            <Text style={s.sectionTitle}>Métricas Extraídas</Text>
            {metrics.map((m, i) => (
              <MetricCard key={i} metric={m} exam={exam} allExams={exams || []} />
            ))}
          </View>
        )}

        {/* ── Ações ─────────────────────────────────── */}
        <View style={s.actions}>
          <TouchableOpacity onPress={handleViewDoc} disabled={actionLoading} style={[s.btnPrimary, SHADOW]}>
            <LinearGradient colors={[C.primary, '#0066CC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.btnGrad}>
              {actionLoading
                ? <ActivityIndicator color="#fff" />
                : <><Feather name="external-link" size={18} color="#fff" /><Text style={s.btnPrimaryText}>Ver Documento Original</Text></>
              }
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShare} disabled={actionLoading} style={[s.btnSecondary, SHADOW]}>
            <Feather name="share-2" size={18} color={C.primary} />
            <Text style={s.btnSecondaryText}>Compartilhar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete} disabled={actionLoading} style={s.btnDelete}>
            <Feather name="trash-2" size={16} color={C.rose} />
            <Text style={s.btnDeleteText}>Excluir registro</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  nav:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: C.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.08)' },
  backBtn:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText:     { fontSize: 17, fontWeight: '600', color: C.primary },
  scroll:       { paddingHorizontal: 20, paddingTop: 20, gap: 20 },

  hero:         { alignItems: 'center', gap: 12, paddingVertical: 8 },
  heroIcon:     { width: 80, height: 80, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  heroTitle:    { fontSize: 24, fontWeight: '900', color: C.text, textAlign: 'center', letterSpacing: -0.6, paddingHorizontal: 16 },
  heroCatChip:  { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4 },
  heroCatText:  { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  heroDate:     { fontSize: 14, color: C.textSec },

  card:         { backgroundColor: C.surface, borderRadius: 20, padding: 18, gap: 14 },
  infoRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel:    { fontSize: 14, color: C.textSec },
  infoValue:    { fontSize: 15, fontWeight: '700', color: C.text, flex: 1, textAlign: 'right', marginLeft: 16 },
  divider:      { height: StyleSheet.hairlineWidth, backgroundColor: C.border },

  alertCard:    { backgroundColor: '#FFFBEB', borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: '#FDE68A' },
  alertHeader:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  alertTitle:   { fontSize: 13, fontWeight: '800', color: '#92400E' },
  alertLine:    { fontSize: 13, color: '#78350F', lineHeight: 20 },

  sectionTitle: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.5 },

  summaryCard:  { borderRadius: 20, overflow: 'hidden' },
  summaryGrad:  { padding: 18, gap: 10 },
  summaryBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  summaryBadgeText:{ fontSize: 10, fontWeight: '800', color: C.purple, letterSpacing: 0.8 },
  summaryText:  { fontSize: 15, color: C.text, lineHeight: 24, fontStyle: 'italic' },

  actions:      { gap: 12 },
  btnPrimary:   { borderRadius: 18, overflow: 'hidden' },
  btnGrad:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56 },
  btnPrimaryText:{ fontSize: 16, fontWeight: '700', color: '#fff' },
  btnSecondary: { height: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.surface },
  btnSecondaryText:{ fontSize: 15, fontWeight: '700', color: C.primary },
  btnDelete:    { height: 48, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(255,45,85,0.07)' },
  btnDeleteText:{ fontSize: 15, fontWeight: '700', color: C.rose },
});
