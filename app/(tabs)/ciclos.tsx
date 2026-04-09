import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Dimensions,
  TextInput,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { 
  ChevronLeft, 
  Calendar, 
  ShieldCheck, 
  ChevronRight, 
  Zap,
  Info,
  X,
  Plus,
  MessageSquare,
  History as HistoryIcon
} from "lucide-react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { 
  cyclesService, 
  TreatmentCycle, 
  CreateCycleDto, 
  TREATMENT_LABELS, 
  TreatmentType 
} from "@/services/cyclesService";
import { Colors, Typography, Spacing, Radius } from "@/constants/theme";
import { DeviceEventEmitter } from "react-native";
import { differenceInDays, addDays, format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const { width } = Dimensions.get("window");

const TREATMENT_TYPES: { id: TreatmentType; label: string; icon: string }[] = [
  { id: "CHEMOTHERAPY", label: "Quimioterapia", icon: "💊" },
  { id: "HORMONOTHERAPY", label: "Hormonioterapia", icon: "💉" },
  { id: "RADIOTHERAPY", label: "Radioterapia", icon: "☢️" },
  { id: "IMMUNOTHERAPY", label: "Imunoterapia", icon: "🛡️" },
  { id: "SURGERY", label: "Cirurgia", icon: "🔪" },
  { id: "TARGETED_THERAPY", label: "Terapia-Alvo", icon: "🎯" },
];

export default function CiclosScreen() {
  const [cycles, setCycles] = useState<TreatmentCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Form de criação
  const [form, setForm] = useState<CreateCycleDto>({
    name: "",
    type: "CHEMOTHERAPY",
    cycleDuration: 21,
    startDate: new Date().toISOString(),
    totalSessions: 6,
    currentSession: 1,
    notes: "",
  });

  const loadCycles = useCallback(async () => {
    try {
      const data = await cyclesService.getCycles();
      setCycles(data);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os ciclos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCycles();
  }, [loadCycles]);

  const activeCycle = useMemo(() => cycles.find((c) => c.isActive), [cycles]);
  const historyCycles = useMemo(() => cycles.filter((c) => !c.isActive).slice(0, 5), [cycles]);

  async function handleCreate() {
    setSaving(true);
    try {
      const finalForm = {
        ...form,
        name: form.name || TREATMENT_LABELS[form.type],
        // Calcular endDate aproximado baseado no total de sessões e duração
        endDate: form.totalSessions && form.cycleDuration 
          ? addDays(new Date(form.startDate), (form.totalSessions - 1) * form.cycleDuration).toISOString()
          : undefined,
      };
      await cyclesService.createCycle(finalForm);
      setShowWizard(false);
      setWizardStep(0);
      await loadCycles();
    } catch (error: any) {
      console.error(error);
      Alert.alert("Erro", "Falha ao salvar ciclo: " + (error.response?.data?.error || "Erro no servidor"));
    } finally {
      setSaving(false);
    }
  }

  const handleBack = () => {
    DeviceEventEmitter.emit('NAVIGATE_TO_INDEX', 2); // Volta para Explorar
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header Estilo Apple */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={handleBack}>
          <ChevronLeft size={20} color={Colors.primary} />
          <Text style={styles.headerBtnText}>Explorar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={() => setShowWizard(true)}>
          <Text style={styles.headerBtnText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.mainTitle}>Ciclo de quimioterapia</Text>

        {activeCycle ? (
          <PremiumCycleCard cycle={activeCycle} />
        ) : (
          <Card style={styles.emptyCard}>
            <Info size={32} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>Nenhum ciclo ativo</Text>
            <Text style={styles.emptyDesc}>Comece a acompanhar o seu tratamento para ter previsões e lembretes.</Text>
            <Button 
              label="Adicionar Ciclo" 
              onPress={() => setShowWizard(true)} 
              size="sm"
              style={{ marginTop: Spacing.lg }}
            />
          </Card>
        )}

        {/* Histórico */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Histórico de Ciclos</Text>
          <TouchableOpacity>
            <Text style={styles.sectionAction}>Ver todos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.historyContainer}>
          {historyCycles.length > 0 ? (
            historyCycles.map((c) => (
              <HistoryItem key={c.id} cycle={c} />
            ))
          ) : (
            <Text style={styles.noHistory}>Sem histórico registrado.</Text>
          )}
        </View>
      </ScrollView>

      {/* Wizard de Criação */}
      <Modal visible={showWizard} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.wizardContainer}>
          <View style={styles.wizardTopNav}>
            <TouchableOpacity onPress={() => setShowWizard(false)} style={styles.wizardClose}>
              <X size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {wizardStep === 0 && <StepWelcome onNext={() => { Keyboard.dismiss(); setWizardStep(1); }} />}
          {wizardStep === 1 && (
            <StepType 
              value={form.type} 
              onSelect={(type) => { Keyboard.dismiss(); setForm(f => ({ ...f, type })); }}
              onNext={() => { Keyboard.dismiss(); setWizardStep(2); }}
            />
          )}
          {wizardStep === 2 && (
            <StepDate 
              name={form.name || ""}
              date={new Date(form.startDate)}
              onBack={() => { Keyboard.dismiss(); setWizardStep(1); }}
              onNext={(name, startDate) => {
                Keyboard.dismiss();
                setForm(f => ({ ...f, name, startDate: startDate.toISOString() }));
                setWizardStep(3);
              }}
            />
          )}
          {wizardStep === 3 && (
            <StepSessions 
              startDate={new Date(form.startDate)}
              cycleDuration={form.cycleDuration}
              total={form.totalSessions || 6}
              current={form.currentSession || 1}
              onBack={() => { Keyboard.dismiss(); setWizardStep(2); }}
              onNext={(total, current) => {
                Keyboard.dismiss();
                setForm(f => ({ ...f, totalSessions: total, currentSession: current }));
                setWizardStep(4);
              }}
            />
          )}
          {wizardStep === 4 && (
            <StepNotes
              value={form.notes || ""}
              onBack={() => { Keyboard.dismiss(); setWizardStep(3); }}
              onFinish={(notes) => {
                Keyboard.dismiss();
                setForm(f => ({ ...f, notes }));
                handleCreate();
              }}
              loading={saving}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// --- Wizard Components ---

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <View style={styles.wizardStep}>
      <Text style={styles.wizardTitle}>Conheça o Acompanhamento de Ciclo</Text>
      
      <View style={styles.benefitList}>
        <BenefitIconRow 
          icon={<Calendar size={24} color="#5856D6" />} 
          color="#EBEAFB"
          title="Previsões e Notificações"
          desc="Saiba exatamente quando será sua próxima sessão e períodos de nadir."
        />
        <BenefitIconRow 
          icon={<HistoryIcon size={24} color="#FF2D55" />} 
          color="#FFE9ED"
          title="Histórico Completo"
          desc="Mantenha um registro de todas as etapas para discutir com seu médico."
        />
        <BenefitIconRow 
          icon={<ShieldCheck size={24} color="#34C759" />} 
          color="#EAF9EE"
          title="Dados Protegidos"
          desc="Suas informações de saúde são privadas e ficam seguras conosco."
        />
      </View>

      <View style={styles.wizardFooter}>
        <Button label="Seguinte" onPress={onNext} fullWidth />
      </View>
    </View>
  );
}

function StepType({ value, onSelect, onNext }: { value: TreatmentType, onSelect: (t: TreatmentType) => void, onNext: () => void }) {
  return (
    <View style={styles.wizardStep}>
      <Text style={styles.wizardTitle}>Qual o tipo de tratamento?</Text>
      <Text style={styles.wizardSubtitle}>Selecione a modalidade que melhor descreve seu ciclo atual.</Text>
      
      <ScrollView style={{ marginTop: Spacing.xl }} showsVerticalScrollIndicator={false}>
        <View style={styles.typeGrid}>
          {TREATMENT_TYPES.map((t) => (
            <TouchableOpacity 
              key={t.id} 
              style={[styles.typeCard, value === t.id && styles.typeCardActive]}
              onPress={() => onSelect(t.id)}
            >
              <Text style={styles.typeIcon}>{t.icon}</Text>
              <Text style={[styles.typeCardLabel, value === t.id && styles.typeCardLabelActive]}>{t.label}</Text>
              {value === t.id && (
                <View style={styles.activeIndicator}>
                  <ShieldCheck size={14} color="#FFF" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.wizardFooter}>
        <Button label="Seguinte" onPress={onNext} fullWidth disabled={!value} />
      </View>
    </View>
  );
}

function StepDate({ name, date, onBack, onNext }: { name: string, date: Date, onBack: () => void, onNext: (n: string, d: Date) => void }) {
  const [localName, setLocalName] = useState(name);
  const [localDate, setLocalDate] = useState(date);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.wizardStep}>
        <Text style={styles.wizardTitle}>Quando começou o tratamento?</Text>
        
        <View style={{ marginTop: Spacing.xl }}>
          <Text style={styles.inputLabel}>NOME DO CICLO (EX: QUIMIO VERMELHA)</Text>
          <TextInput 
            style={styles.wizardInput} 
            placeholder="Toque para digitar..."
            value={localName}
            onChangeText={setLocalName}
            placeholderTextColor="#C7C7CC"
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />

          <Text style={[styles.inputLabel, { marginTop: Spacing.lg }]}>DATA DE INÍCIO</Text>
          {Platform.OS === 'ios' ? (
            <View style={styles.iosPickerContainer}>
              <DateTimePicker
                value={localDate}
                mode="date"
                display="spinner"
                onChange={(_event: DateTimePickerEvent, d?: Date) => d && setLocalDate(d)}
                locale="pt-BR"
                textColor="#000"
              />
            </View>
          ) : (
            <TouchableOpacity style={styles.dateSelectorMock} onPress={() => {}}>
               <Text style={styles.dateSelectorText}>{format(localDate, "dd 'de' MMMM", { locale: ptBR })}</Text>
               <Calendar size={20} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.wizardFooterRow}>
          <Button label="Voltar" variant="secondary" onPress={onBack} style={{ flex: 1 }} />
          <View style={{ width: Spacing.md }} />
          <Button label="Seguinte" onPress={() => onNext(localName, localDate)} style={{ flex: 2 }} />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

function StepSessions({ 
  startDate, 
  cycleDuration, 
  total, 
  current, 
  onBack, 
  onNext 
}: { 
  startDate: Date, 
  cycleDuration: number, 
  total: number, 
  current: number, 
  onBack: () => void, 
  onNext: (t: number, c: number) => void 
}) {
  const [localTotal, setLocalTotal] = useState(String(total));
  const [localCurrent, setLocalCurrent] = useState(String(current));

  // Lógica de Sugestão automática
  useEffect(() => {
    const daysSinceStart = differenceInDays(new Date(), startDate);
    if (daysSinceStart > 0) {
      const estimatedSession = Math.floor(daysSinceStart / cycleDuration) + 1;
      setLocalCurrent(String(Math.min(estimatedSession, total)));
    } else {
      setLocalCurrent("1");
    }
  }, [startDate, cycleDuration, total]);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.wizardStep}>
        <Text style={styles.wizardTitle}>Quantas sessões no total?</Text>
        
        <View style={{ marginTop: Spacing.xl }}>
          <Text style={styles.inputLabel}>TOTAL DE SESSÕES ESTIMADAS</Text>
          <TextInput 
            style={styles.wizardInput} 
            keyboardType="numeric"
            value={localTotal}
            onChangeText={setLocalTotal}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />

          <Text style={[styles.inputLabel, { marginTop: Spacing.lg }]}>SESSÃO ATUAL (BASEADA NA DATA)</Text>
          <TextInput 
            style={styles.wizardInput} 
            keyboardType="numeric"
            value={localCurrent}
            onChangeText={setLocalCurrent}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />
          <Text style={styles.inputHint}>
            Calculamos que você está na sessão {localCurrent} com base na data de início ({format(startDate, 'dd/MM')}).
          </Text>
        </View>

        <View style={styles.wizardFooterRow}>
          <Button label="Voltar" variant="secondary" onPress={onBack} style={{ flex: 1 }} />
          <View style={{ width: Spacing.md }} />
          <Button label="Seguinte" onPress={() => onNext(Number(localTotal), Number(localCurrent))} style={{ flex: 2 }} />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

function StepNotes({ value, onBack, onFinish, loading }: { value: string, onBack: () => void, onFinish: (n: string) => void, loading: boolean }) {
  const [localNotes, setLocalNotes] = useState(value);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.wizardStep}>
        <Text style={styles.wizardTitle}>Observações e Detalhes</Text>
        <Text style={styles.wizardSubtitle}>Adicione medicamentos de suporte ou notas importantes sobre este ciclo.</Text>
        
        <View style={{ marginTop: Spacing.xl, flex: 1 }}>
          <TextInput 
            style={styles.notesInput} 
            placeholder="Ex: Tomando Ondansetrona 8mg de 8h em 8h..."
            value={localNotes}
            onChangeText={setLocalNotes}
            multiline
            textAlignVertical="top"
            placeholderTextColor="#C7C7CC"
          />
        </View>

        <View style={styles.wizardFooterRow}>
          <Button label="Voltar" variant="secondary" onPress={onBack} style={{ flex: 1 }} />
          <View style={{ width: Spacing.md }} />
          <Button label="Finalizar" onPress={() => onFinish(localNotes)} style={{ flex: 2 }} loading={loading} />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

function BenefitIconRow({ icon, color, title, desc }: { icon: any, color: string, title: string, desc: string }) {
  return (
    <View style={styles.benefitRow}>
      <View style={[styles.benefitIconBox, { backgroundColor: color }]}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.benefitTitle}>{title}</Text>
        <Text style={styles.benefitDesc}>{desc}</Text>
      </View>
    </View>
  );
}

// --- List Items ---

function PremiumCycleCard({ cycle }: { cycle: TreatmentCycle }) {
  const progress = cycle.totalSessions && cycle.currentSession 
    ? (cycle.currentSession / cycle.totalSessions) * 100 
    : 0;

  return (
    <View style={styles.premiumCard}>
      <View style={styles.pcTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.pcTitle}>{cycle.name || TREATMENT_LABELS[cycle.type]}</Text>
          <Text style={styles.pcType}>{TREATMENT_LABELS[cycle.type]} • {cycle.currentSession}/{cycle.totalSessions} sessões</Text>
        </View>
        <View style={styles.pcBadge}>
           <Zap size={14} color="#FF2D55" fill="#FF2D55" />
        </View>
      </View>

      <View style={styles.pcMain}>
        <Text style={styles.pcDayLabel}>Dia {cycle.currentCycleDay}</Text>
        <Text style={styles.pcDuration}>de {cycle.cycleDuration} dias</Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressBarEffect, { width: `${progress}%` }]} />
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>INÍCIO</Text>
          <Text style={styles.infoValue}>{format(new Date(cycle.startDate), 'dd MMM yy', { locale: ptBR })}</Text>
        </View>
        <View style={styles.infoBox}>
           <Text style={styles.infoLabel}>PRÓXIMO</Text>
           <Text style={styles.infoValue}>
             {cycle.nextInfusionDate ? format(new Date(cycle.nextInfusionDate), 'dd MMM', { locale: ptBR }) : '--'}
           </Text>
        </View>
      </View>
    </View>
  );
}

function HistoryItem({ cycle }: { cycle: TreatmentCycle }) {
  return (
    <TouchableOpacity style={styles.historyItem}>
      <View style={styles.historyIcon}>
        <HistoryIcon size={20} color={Colors.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.historyName}>{cycle.name || TREATMENT_LABELS[cycle.type]}</Text>
        <Text style={styles.historySub}>Finalizado em {format(new Date(cycle.startDate), 'MMMM yyyy', { locale: ptBR })}</Text>
      </View>
      <ChevronRight size={16} color="#C7C7CC" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  headerBtn: { flexDirection: "row", alignItems: "center" },
  headerBtnText: { color: Colors.primary, fontSize: 17, marginLeft: -4 },
  content: { padding: Spacing.md, paddingBottom: 100 },
  mainTitle: {
    fontSize: Typography["2xl"],
    fontWeight: "800",
    color: "#000",
    letterSpacing: -1,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  
  // Premium Card
  premiumCard: {
    backgroundColor: "#FFF",
    borderRadius: 28,
    padding: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 32,
  },
  pcTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: Spacing.md },
  pcTitle: { fontSize: 20, fontWeight: "700", color: "#000" },
  pcType: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  pcBadge: { backgroundColor: "#FFE9ED", padding: 8, borderRadius: 12 },
  pcMain: { flexDirection: "row", alignItems: "baseline", marginBottom: Spacing.md },
  pcDayLabel: { fontSize: 44, fontWeight: "900", color: "#000", letterSpacing: -1 },
  pcDuration: { fontSize: 15, color: Colors.textSecondary, marginLeft: 8, fontWeight: "500" },
  progressContainer: { height: 10, backgroundColor: "#F2F2F7", borderRadius: 5, overflow: "hidden", marginBottom: Spacing.xl },
  progressBarEffect: { height: "100%", backgroundColor: "#FF2D55" },
  infoRow: { flexDirection: "row", gap: Spacing.md },
  infoBox: { flex: 1, backgroundColor: "#F9F9FB", padding: Spacing.md, borderRadius: 16 },
  infoLabel: { fontSize: 10, fontWeight: "800", color: "#A2A2A7" },
  infoValue: { fontSize: 14, fontWeight: "700", color: "#000", marginTop: 4 },

  emptyCard: { alignItems: "center", paddingVertical: 48, borderRadius: 28, borderWidth: 1, borderColor: "#E5E5EA", backgroundColor: "#F9F9FB" },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: "#000", marginTop: 16 },
  emptyDesc: { fontSize: 14, color: Colors.textSecondary, textAlign: "center", marginTop: 8, paddingHorizontal: 32 },

  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: "#000" },
  sectionAction: { color: Colors.primary, fontSize: 15, fontWeight: "600" },
  
  historyContainer: { backgroundColor: "#FFF", borderRadius: 24, overflow: "hidden" },
  historyItem: { flexDirection: "row", alignItems: "center", padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: "#F2F2F7" },
  historyIcon: { backgroundColor: "#F2F2F7", padding: 10, borderRadius: 12, marginRight: Spacing.md },
  historyName: { fontSize: 16, fontWeight: "600", color: "#000" },
  historySub: { fontSize: 13, color: Colors.textSecondary, marginTop: 1 },
  noHistory: { textAlign: "center", padding: Spacing.xl, color: Colors.textSecondary },

  // Wizard Styles
  wizardContainer: { flex: 1, backgroundColor: "#FFF" },
  wizardTopNav: { padding: Spacing.md, alignItems: "flex-end" },
  wizardClose: { backgroundColor: "#F2F2F7", padding: 10, borderRadius: 20 },
  wizardStep: { flex: 1, paddingHorizontal: 24, paddingBottom: 24 },
  wizardTitle: { fontSize: 28, fontWeight: "800", color: "#000", letterSpacing: -1 },
  wizardSubtitle: { fontSize: 15, color: Colors.textSecondary, marginTop: 8, lineHeight: 22 },
  benefitList: { marginTop: 32, gap: 24 },
  benefitRow: { flexDirection: "row", gap: 16, alignItems: "center" },
  benefitIconBox: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  benefitTitle: { fontSize: 16, fontWeight: "700", color: "#000" },
  benefitDesc: { fontSize: 14, color: Colors.textSecondary, marginTop: 2, lineHeight: 20 },
  wizardFooter: { marginTop: "auto", paddingBottom: 8 },
  wizardFooterRow: { flexDirection: "row", marginTop: "auto", paddingBottom: 8 },

  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  typeCard: { width: (width - 60) / 2, backgroundColor: "#F2F2F7", padding: 20, borderRadius: 20, alignItems: "center" },
  typeCardActive: { backgroundColor: Colors.primary, transform: [{ scale: 1.02 }] },
  typeIcon: { fontSize: 32, marginBottom: 8 },
  typeCardLabel: { fontSize: 13, fontWeight: "700", textAlign: "center", color: "#48484A" },
  typeCardLabelActive: { color: "#FFF" },
  activeIndicator: { position: "absolute", top: 10, right: 10, backgroundColor: "rgba(255,255,255,0.3)", padding: 4, borderRadius: 10 },

  inputLabel: { fontSize: 11, fontWeight: "800", color: "#A2A2A7", letterSpacing: 0.5 },
  wizardInput: { backgroundColor: "#F2F2F7", fontSize: 18, fontWeight: "700", padding: 20, borderRadius: 16, marginTop: 12, color: "#000" },
  iosPickerContainer: { marginTop: 12, backgroundColor: "#F2F2F7", borderRadius: 16, overflow: "hidden" },
  dateSelectorMock: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#F2F2F7", padding: 20, borderRadius: 16, marginTop: 12 },
  dateSelectorText: { fontSize: 18, fontWeight: "700", color: "#000" },
  inputHint: { fontSize: 13, color: Colors.textSecondary, marginTop: 12, fontStyle: "italic" },
  
  notesInput: { flex: 1, backgroundColor: "#F2F2F7", padding: 20, borderRadius: 20, fontSize: 16, color: "#000" },
});
