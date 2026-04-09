import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Animated,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { examsService, ExamWithSummary } from "@/services/examsService";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAppStore } from "@/store/useAppStore";

const { width: SW } = Dimensions.get("window");

// ─── Design Tokens ─────────────────────────────────────────────
const C = {
  bg:      '#F2F2F7',
  surface: '#FFFFFF',
  dim:     '#F7F7FC',
  primary: '#007AFF',
  rose:    '#FF2D55',
  green:   '#34C759',
  purple:  '#A855F7',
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
  shadowRadius: 16,
  elevation: 4,
} as const;

// ─── Categorias ────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'Laboratorial', icon: 'droplet',    color: '#3B82F6' },
  { id: 'Imagem',       icon: 'image',      color: '#8B5CF6' },
  { id: 'Receita',      icon: 'file-text',  color: '#10B981' },
  { id: 'Laudo',        icon: 'clipboard',  color: '#F59E0B' },
  { id: 'Patologia',    icon: 'activity',   color: '#EF4444' },
  { id: 'Outros',       icon: 'folder',     color: '#6B7280' },
];

// ─── Modal de Confirmação IA Premium ──────────────────────────
function AIConfirmModal({
  visible,
  data,
  onClose,
  onSave,
  saving,
}: {
  visible: boolean;
  data: any;
  onClose: () => void;
  onSave: (p: { title: string; category: string; date: string }) => void;
  saving: boolean;
}) {
  const [title,    setTitle]    = useState('');
  const [category, setCategory] = useState('Laboratorial');
  const [date,     setDate]     = useState('');

  useEffect(() => {
    if (data) {
      setTitle(data.analysis?.title || '');
      setCategory(data.analysis?.category || 'Laboratorial');
      setDate(data.analysis?.date || format(new Date(), 'yyyy-MM-dd'));
    }
  }, [data]);

  const metrics: { label: string; value: string; unit: string }[] =
    data?.analysis?.metrics || [];
  const summary: string = data?.analysis?.simplifiedSummary || '';
  const doctor: string  = data?.analysis?.doctor || '';
  const alerts: string[]= data?.analysis?.alerts || [];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={aim.safe}>
        {/* ── Cabeçalho ─────────────────────────────── */}
        <View style={aim.header}>
          <TouchableOpacity onPress={onClose} style={aim.closeBtn}>
            <Feather name="x" size={18} color={C.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={aim.headerTitle}>Revisar Análise IA</Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={aim.scroll} showsVerticalScrollIndicator={false}>
          {/* ── Badge IA ─────────────────────────────── */}
          <LinearGradient
            colors={['#7C3AED', '#A855F7']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={aim.aiBadge}
          >
            <Feather name="zap" size={16} color="#fff" />
            <Text style={aim.aiText}>Aura IA extraiu os seguintes dados</Text>
          </LinearGradient>

          {/* ── Alertas ──────────────────────────────── */}
          {alerts.length > 0 && (
            <View style={aim.alertBox}>
              <Feather name="alert-triangle" size={14} color="#D97706" />
              <View style={{ flex: 1 }}>
                {alerts.map((a, i) => (
                  <Text key={i} style={aim.alertText}>• {a}</Text>
                ))}
              </View>
            </View>
          )}

          {/* ── Resumo da IA ─────────────────────────── */}
          {summary !== '' && (
            <View style={aim.summaryCard}>
              <Text style={aim.summaryTitle}>Resumo</Text>
              <Text style={aim.summaryText}>"{summary}"</Text>
              {doctor !== '' && (
                <View style={aim.doctorRow}>
                  <Feather name="user" size={12} color={C.textSec} />
                  <Text style={aim.doctorText}>{doctor}</Text>
                </View>
              )}
            </View>
          )}

          {/* ── Métricas extraídas ────────────────────── */}
          {metrics.length > 0 && (
            <View style={aim.metricsSection}>
              <Text style={aim.fieldLabel}>Métricas extraídas</Text>
              <View style={aim.metricsGrid}>
                {metrics.map((m, i) => (
                  <View key={i} style={aim.metricChip}>
                    <Text style={aim.metricLabel}>{m.label}</Text>
                    <Text style={aim.metricValue}>{m.value}<Text style={aim.metricUnit}> {m.unit}</Text></Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Campos editáveis ─────────────────────── */}
          <View style={aim.editSection}>
            <Text style={aim.editTitle}>Confirme ou ajuste os dados</Text>

            <Text style={aim.fieldLabel}>Título do Exame</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={aim.input}
              placeholder="Ex: Hemograma Completo"
              placeholderTextColor={C.textSec}
            />

            <Text style={aim.fieldLabel}>Data do Exame</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              style={aim.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.textSec}
              keyboardType="numbers-and-punctuation"
            />

            <Text style={aim.fieldLabel}>Categoria</Text>
            <View style={aim.categoryGrid}>
              {CATEGORIES.map(cat => {
                const active = category === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    style={[aim.categoryChip, active && { borderColor: cat.color, backgroundColor: cat.color + '15' }]}
                  >
                    <Feather name={cat.icon as any} size={14} color={active ? cat.color : C.textSec} />
                    <Text style={[aim.categoryText, active && { color: cat.color, fontWeight: '700' }]}>
                      {cat.id}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Ações ─────────────────────────────────── */}
          <View style={aim.actions}>
            <TouchableOpacity onPress={onClose} style={aim.cancelBtn} disabled={saving}>
              <Text style={aim.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onSave({ title, category, date })}
              disabled={saving || !title.trim()}
              style={[aim.saveBtn, (!title.trim() || saving) && aim.saveBtnDisabled]}
            >
              <LinearGradient
                colors={['#007AFF', '#0066CC']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={aim.saveBtnGrad}
              >
                {saving
                  ? <ActivityIndicator color="#fff" />
                  : <><Feather name="check" size={16} color="#fff" /><Text style={aim.saveText}>Salvar Exame</Text></>
                }
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const aim = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: C.surface },
  header:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  closeBtn:      { width: 36, height: 36, borderRadius: 18, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center' },
  headerTitle:   { fontSize: 17, fontWeight: '700', color: C.text },
  scroll:        { padding: 20, gap: 16 },

  aiBadge:       { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16 },
  aiText:        { fontSize: 14, fontWeight: '700', color: '#fff', flex: 1 },

  alertBox:      { flexDirection: 'row', gap: 10, backgroundColor: '#FFFBEB', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#FDE68A' },
  alertText:     { fontSize: 13, color: '#92400E', lineHeight: 20 },

  summaryCard:   { backgroundColor: C.dim, borderRadius: 20, padding: 16, gap: 10 },
  summaryTitle:  { fontSize: 12, fontWeight: '800', color: C.purple, letterSpacing: 0.5 },
  summaryText:   { fontSize: 14, color: C.text, lineHeight: 22, fontStyle: 'italic' },
  doctorRow:     { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.border, paddingTop: 10 },
  doctorText:    { fontSize: 12, color: C.textSec },

  metricsSection:{ gap: 10 },
  metricsGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricChip:    { flex: 1, minWidth: (SW - 60) / 2, backgroundColor: C.dim, borderRadius: 16, padding: 14 },
  metricLabel:   { fontSize: 11, fontWeight: '700', color: C.textSec, marginBottom: 4 },
  metricValue:   { fontSize: 20, fontWeight: '900', color: C.primary, letterSpacing: -0.5 },
  metricUnit:    { fontSize: 12, fontWeight: '500', color: C.textSec },

  editSection:   { gap: 10 },
  editTitle:     { fontSize: 18, fontWeight: '800', color: C.text, letterSpacing: -0.4 },
  fieldLabel:    { fontSize: 13, fontWeight: '700', color: C.textSec },
  input:         { backgroundColor: C.dim, borderRadius: 14, paddingHorizontal: 16, height: 50, fontSize: 15, color: C.text, borderWidth: 1, borderColor: C.border },
  categoryGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip:  { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.dim },
  categoryText:  { fontSize: 13, color: C.textSec },

  actions:       { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn:     { flex: 1, height: 52, borderRadius: 16, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center' },
  cancelText:    { fontSize: 15, fontWeight: '700', color: C.textSec },
  saveBtn:       { flex: 2, borderRadius: 16, overflow: 'hidden' },
  saveBtnDisabled:{ opacity: 0.5 },
  saveBtnGrad:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52 },
  saveText:      { fontSize: 15, fontWeight: '700', color: '#fff' },
});

// ─── Card de Exame ─────────────────────────────────────────────
function ExamCard({ exam, onPress }: { exam: ExamWithSummary; onPress: () => void }) {
  const cat = CATEGORIES.find(c => c.id === exam.category) || CATEGORIES[5];

  return (
    <TouchableOpacity onPress={onPress} style={[ec.card, SHADOW]} activeOpacity={0.75}>
      <View style={ec.inner}>
        <View style={[ec.iconBox, { backgroundColor: cat.color + '18' }]}>
          <Feather name={cat.icon as any} size={20} color={cat.color} />
        </View>
        <View style={ec.info}>
          <Text style={ec.title} numberOfLines={1}>{exam.title}</Text>
          <View style={ec.meta}>
            <View style={[ec.catChip, { backgroundColor: cat.color + '15' }]}>
              <Text style={[ec.catText, { color: cat.color }]}>{exam.category}</Text>
            </View>
            <Text style={ec.date}>{format(parseISO(exam.date), "dd MMM yyyy", { locale: ptBR })}</Text>
          </View>
        </View>
        <Feather name="chevron-right" size={18} color={C.border} />
      </View>

      {exam.aiSummary?.simplifiedSummary && (
        <>
          <View style={ec.divider} />
          <View style={ec.aiRow}>
            <Feather name="zap" size={11} color={C.purple} />
            <Text style={ec.aiText} numberOfLines={2}>{exam.aiSummary.simplifiedSummary}</Text>
          </View>
        </>
      )}
    </TouchableOpacity>
  );
}

const ec = StyleSheet.create({
  card:    { backgroundColor: C.surface, borderRadius: 20, overflow: 'hidden' },
  inner:   { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  iconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  info:    { flex: 1, gap: 6 },
  title:   { fontSize: 15, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
  meta:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  catText: { fontSize: 11, fontWeight: '700' },
  date:    { fontSize: 12, color: C.textSec },
  divider: { height: 1, backgroundColor: C.dim, marginHorizontal: 16 },
  aiRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 6, padding: 12, paddingTop: 10 },
  aiText:  { fontSize: 12, color: C.textSec, flex: 1, lineHeight: 17 },
});

// ─── Modal de Upload ───────────────────────────────────────────
function UploadModal({ visible, onClose, onCamera, onGallery, onFile }: {
  visible: boolean;
  onClose: () => void;
  onCamera: () => void;
  onGallery: () => void;
  onFile: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={um.overlay}>
        <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFillObject} />
        <View style={um.sheet}>
          <View style={um.handle} />
          <LinearGradient colors={['#7C3AED', '#A855F7']} style={um.aiHeader}>
            <Feather name="zap" size={20} color="#fff" />
            <Text style={um.aiHeaderTitle}>Adicionar Exame</Text>
          </LinearGradient>
          <Text style={um.sub}>Aura IA irá extrair os dados automaticamente</Text>

          {[
            { icon: 'camera' as const,    label: 'Tirar Foto',       sub: 'Câmera do celular',  color: '#3B82F6', action: onCamera },
            { icon: 'image' as const,     label: 'Galeria',          sub: 'Imagens salvas',     color: '#EC4899', action: onGallery },
            { icon: 'file' as const,      label: 'Arquivos / PDF',   sub: 'Dos seus documentos', color: C.purple,  action: onFile },
          ].map(opt => (
            <TouchableOpacity key={opt.label} style={um.option} onPress={opt.action}>
              <View style={[um.optIcon, { backgroundColor: opt.color }]}>
                <Feather name={opt.icon} size={20} color="#fff" />
              </View>
              <View>
                <Text style={um.optLabel}>{opt.label}</Text>
                <Text style={um.optSub}>{opt.sub}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={um.cancelBtn} onPress={onClose}>
            <Text style={um.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const um = StyleSheet.create({
  overlay:      { flex: 1, justifyContent: 'flex-end' },
  sheet:        { backgroundColor: C.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40 },
  handle:       { width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  aiHeader:     { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, marginBottom: 8 },
  aiHeaderTitle:{ fontSize: 16, fontWeight: '700', color: '#fff' },
  sub:          { fontSize: 13, color: C.textSec, marginBottom: 20, paddingHorizontal: 4 },
  option:       { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: C.dim, borderRadius: 16, marginBottom: 10, gap: 14 },
  optIcon:      { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  optLabel:     { fontSize: 15, fontWeight: '700', color: C.text },
  optSub:       { fontSize: 12, color: C.textSec, marginTop: 2 },
  cancelBtn:    { height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  cancelText:   { fontSize: 15, fontWeight: '700', color: C.textSec },
});

// ─── Tela Principal ────────────────────────────────────────────
export default function ExamesScreen() {
  const router = useRouter();
  const { exams, syncExams } = useAppStore();
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [searchQuery,  setSearchQuery]  = useState("");
  const [showUpload,   setShowUpload]   = useState(false);
  const [uploading,    setUploading]    = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [refreshing,   setRefreshing]   = useState(false);
  const hasData = exams && exams.length > 0;
  const [loading, setLoading] = useState(!hasData);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => { await syncExams(); setLoading(false); })();
  }, []);

  useEffect(() => {
    if (uploading) {
      Animated.loop(Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.7, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 900, useNativeDriver: true }),
      ])).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [uploading]);

  const onRefresh = async () => { setRefreshing(true); await syncExams(); setRefreshing(false); };

  // ── Upload helpers ──────────────────────────────────────────
  const compress = async (uri: string) => {
    try {
      const r = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1080 } }], { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG });
      return r.uri;
    } catch { return uri; }
  };

  const upload = async (files: { uri: string; name: string; type: string }[]) => {
    try {
      setShowUpload(false);
      setUploading(true);
      const processed = await Promise.all(files.map(async f => {
        if (f.type?.includes('image/')) return { ...f, uri: await compress(f.uri) };
        return f;
      }));
      const result = await examsService.analyzeExam(processed);
      setAnalysisData(result);
      setShowConfirm(true);
    } catch (error: any) {
      Alert.alert("Erro", error?.response?.data?.message || "Falha ao analisar o exame.");
    } finally {
      setUploading(false);
    }
  };

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permissão', 'Acesso à câmera é necessário.');
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!r.canceled && r.assets[0]) upload([{ uri: r.assets[0].uri, name: `foto_${Date.now()}.jpg`, type: 'image/jpeg' }]);
  };

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permissão', 'Acesso à galeria é necessário.');
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 5, quality: 0.8 });
    if (!r.canceled && r.assets) upload(r.assets.map(a => ({ uri: a.uri, name: a.fileName || 'img.jpg', type: a.mimeType || 'image/jpeg' })));
  };

  const handleFile = async () => {
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], multiple: true });
      if (!r.canceled && r.assets) {
        if (r.assets.length > 5) return Alert.alert("Limite", "Máximo de 5 arquivos.");
        upload(r.assets.map(a => ({ uri: a.uri, name: a.name, type: a.mimeType || 'application/pdf' })));
      }
    } catch {}
  };

  const handleSave = async ({ title, category, date }: { title: string; category: string; date: string }) => {
    if (!analysisData) return;
    try {
      setSaving(true);
      setShowConfirm(false);
      await examsService.saveConfirmedExam({
        title,
        category,
        tags:      analysisData.analysis.tags || [],
        date,
        fileKey:   analysisData.fileKey,
        aiSummary: analysisData.analysis,
      });
      Alert.alert("✅ Exame salvo!", "O registro foi adicionado com sucesso.");
      await syncExams();
    } catch {
      Alert.alert("Erro", "Não foi possível salvar.");
      setShowConfirm(true);
    } finally {
      setSaving(false);
    }
  };

  // ── Filtros ─────────────────────────────────────────────────
  const dynamicFilters = ["Todos", ...Array.from(new Set((exams || []).map(e => e.category))).filter(Boolean)];

  const grouped = useMemo(() => {
    let list = exams || [];
    if (activeFilter !== "Todos") list = list.filter(e => e.category === activeFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(e => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q));
    }
    return list.reduce((acc, exam) => {
      const key = format(parseISO(exam.date), "MMMM / yyyy", { locale: ptBR }).toUpperCase();
      if (!acc[key]) acc[key] = [];
      acc[key].push(exam);
      return acc;
    }, {} as Record<string, ExamWithSummary[]>);
  }, [exams, activeFilter, searchQuery]);

  return (
    <View style={s.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        >
          {/* ── Header ─────────────────────────────── */}
          <View style={s.header}>
            <View>
              <Text style={s.title}>Exames</Text>
              <Text style={s.subtitle}>{(exams || []).length} registros</Text>
            </View>
            <TouchableOpacity onPress={() => setShowUpload(true)} style={s.addBtnWrap} activeOpacity={0.8}>
              <LinearGradient colors={['#7C3AED', C.purple]} style={s.addBtn}>
                <Feather name="plus" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* ── Busca ───────────────────────────────── */}
          <View style={s.searchBox}>
            <Feather name="search" size={16} color={C.textSec} />
            <TextInput
              style={s.searchInput}
              placeholder="Buscar exames..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={C.textSec}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Feather name="x-circle" size={16} color={C.textSec} />
              </TouchableOpacity>
            )}
          </View>

          {/* ── Filtros ─────────────────────────────── */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
            {dynamicFilters.map(f => (
              <TouchableOpacity
                key={f}
                onPress={() => setActiveFilter(f)}
                style={[s.filter, activeFilter === f && s.filterActive]}
              >
                <Text style={[s.filterText, activeFilter === f && s.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* ── Estado: Carregando IA ────────────────── */}
          {uploading && (
            <Animated.View style={[s.aiLoader, { opacity: pulseAnim }]}>
              <LinearGradient colors={['#EDE9FE', '#DDD6FE']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.aiLoaderInner}>
                <ActivityIndicator size="small" color={C.purple} />
                <View>
                  <Text style={s.aiLoaderTitle}>Aura IA está lendo seu exame…</Text>
                  <Text style={s.aiLoaderSub}>Isso pode levar alguns segundos</Text>
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          {/* ── Lista de Exames ──────────────────────── */}
          {!loading && Object.keys(grouped).length === 0 && !uploading && (
            <TouchableOpacity style={s.empty} onPress={() => setShowUpload(true)}>
              <Feather name="inbox" size={40} color={C.textSec} />
              <Text style={s.emptyTitle}>Nenhum exame registrado</Text>
              <Text style={s.emptySub}>Toque aqui para adicionar seu primeiro exame</Text>
            </TouchableOpacity>
          )}

          {Object.entries(grouped).map(([month, items]) => (
            <View key={month} style={{ gap: 10 }}>
              <Text style={s.monthLabel}>{month}</Text>
              {items.map(exam => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  onPress={() => router.push(`/exame/${exam.id}`)}
                />
              ))}
            </View>
          ))}

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>

      {/* ── Modals ────────────────────────────────── */}
      <UploadModal
        visible={showUpload}
        onClose={() => setShowUpload(false)}
        onCamera={handleCamera}
        onGallery={handleGallery}
        onFile={handleFile}
      />

      <AIConfirmModal
        visible={showConfirm}
        data={analysisData}
        onClose={() => { setShowConfirm(false); setSaving(false); }}
        onSave={handleSave}
        saving={saving}
      />
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────
const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: C.bg },
  scroll:         { paddingHorizontal: 20, paddingTop: 8, gap: 20 },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 8 },
  title:          { fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 },
  subtitle:       { fontSize: 14, color: C.textSec, marginTop: 3 },
  addBtnWrap:     { marginTop: 4 },
  addBtn:         { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  searchBox:      { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, height: 46, gap: 10, ...SHADOW },
  searchInput:    { flex: 1, fontSize: 15, color: C.text },

  filters:        { gap: 8, paddingBottom: 2 },
  filter:         { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: C.surface },
  filterActive:   { backgroundColor: C.primary },
  filterText:     { fontSize: 13, fontWeight: '600', color: C.textSec },
  filterTextActive:{ color: '#fff' },

  aiLoader:       { borderRadius: 20, overflow: 'hidden' },
  aiLoaderInner:  { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  aiLoaderTitle:  { fontSize: 15, fontWeight: '700', color: '#4C1D95' },
  aiLoaderSub:    { fontSize: 12, color: '#7C3AED', marginTop: 2 },

  empty:          { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle:     { fontSize: 17, fontWeight: '700', color: C.text },
  emptySub:       { fontSize: 14, color: C.textSec, textAlign: 'center' },

  monthLabel:     { fontSize: 12, fontWeight: '800', color: C.textSec, letterSpacing: 0.5 },
});
