import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Platform,
  TouchableOpacity,
  DeviceEventEmitter
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Spacing } from "@/constants/theme";
import { Feather, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const HEALTH_CATEGORIES = [
  { id: "1", title: "Exames", icon: "file-text", color: "#A855F7", type: "feather", route: "/exames" },
  { id: "2", title: "Medicamentos", icon: "pill", color: "#007AFF", type: "material", route: "/medicamentos" },
  { id: "3", title: "Nutrição", icon: "utensils", color: "#34C759", type: "fa5", route: "/nutricao" },
  { id: "4", title: "Sintomas", icon: "activity", color: "#FF9500", type: "feather", route: "/sintomas" },
  { id: "5", title: "Agendamentos", icon: "calendar", color: "#8E8E93", type: "feather", route: null },
  { id: "6", title: "Ciclo de quimioterapia", icon: "zap", color: "#FF2D55", type: "feather", route: "/ciclos" },
  { id: "7", title: "Atividade", icon: "trending-up", color: "#34C759", type: "feather", route: null },
  { id: "8", title: "Sinais vitais", icon: "heart", color: "#FF2100", type: "feather", route: null },
];

const ROUTE_TO_INDEX: Record<string, number> = {
  '/exames': 1,
  '/medicamentos': 3,
  '/sintomas': 4,
  '/nutricao': 5,
  '/ciclos': 6,
};

export default function CategoriasScreen() {
  const handlePress = (route: string | null) => {
    if (!route) return;
    const index = ROUTE_TO_INDEX[route];
    if (index !== undefined) {
      DeviceEventEmitter.emit('NAV_TO_INDEX', index);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
          <Text style={styles.mainTitle}>Explorar</Text>

          <Text style={styles.sectionTitle}>Categorias de Saúde</Text>
          <View style={styles.categoriesCard}>
            {HEALTH_CATEGORIES.map((cat, index) => (
              <View key={cat.id}>
                <TouchableOpacity 
                  style={styles.categoryRow}
                  onPress={() => handlePress(cat.route)}
                >
                  <View style={styles.categoryIconBox}>
                    <View style={styles.iconWrapper}>
                      {cat.type === "feather" && <Feather name={cat.icon as any} size={18} color={cat.color} />}
                      {cat.type === "material" && <MaterialCommunityIcons name={cat.icon as any} size={20} color={cat.color} />}
                      {cat.type === "fa5" && <FontAwesome5 name={cat.icon} size={16} color={cat.color} />}
                    </View>
                    <Text style={styles.categoryTitle}>{cat.title}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color="#C7C7CC" />
                </TouchableOpacity>
                {index < HEALTH_CATEGORIES.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>

          <View style={styles.sharingSection}>
            <View style={styles.sharingIconCircle}>
              <Feather name="users" size={28} color="#A855F7" />
            </View>
            <Text style={styles.sharingTitle}>Compartilhamento de Saúde</Text>
            
            <View style={styles.sharingItem}>
              <View style={styles.sharingItemIcon}>
                <Feather name="check-circle" size={18} color="#3B82F6" />
              </View>
              <View style={styles.sharingItemText}>
                <Text style={styles.sharingItemTitle}>Você Tem o Controle</Text>
                <Text style={styles.sharingItemSub}>Compartilhe dados de Saúde com segurança e mantenha seus amigos e familiares atualizados.</Text>
              </View>
            </View>

            <View style={styles.sharingItem}>
              <View style={styles.sharingItemIcon}>
                <Feather name="lock" size={18} color="#3B82F6" />
              </View>
              <View style={styles.sharingItemText}>
                <Text style={styles.sharingItemTitle}>Privado e Seguro</Text>
                <Text style={styles.sharingItemSub}>As informações são criptografadas e você pode parar de compartilhar a qualquer momento.</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareButtonText}>Compartilhar com Alguém</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 160 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  safe: { flex: 1 },
  scrollContent: { padding: Spacing.lg },
  mainTitle: { fontSize: 34, fontWeight: "bold", color: Colors.textPrimary, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginBottom: 16 },
  categoriesCard: { backgroundColor: 'white', borderRadius: 24, paddingHorizontal: 16, marginBottom: 40, ...Colors.shadow },
  categoryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14 },
  categoryIconBox: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrapper: { width: 24, alignItems: "center", justifyContent: "center" },
  categoryTitle: { fontSize: 17, fontWeight: "500", color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 36 },
  sharingSection: { alignItems: "center", paddingHorizontal: 10, marginBottom: 40 },
  sharingIconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#F3E8FF', alignItems: "center", justifyContent: "center", marginBottom: 16 },
  sharingTitle: { fontSize: 20, fontWeight: "800", color: Colors.textPrimary, marginBottom: 24, textAlign: "center" },
  sharingItem: { flexDirection: "row", marginBottom: 20, width: '100%' },
  sharingItemIcon: { width: 32, paddingTop: 2 },
  sharingItemText: { flex: 1 },
  sharingItemTitle: { fontSize: 15, fontWeight: "700", color: Colors.textPrimary, marginBottom: 2 },
  sharingItemSub: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  shareButton: { backgroundColor: '#3B82F6', width: '100%', height: 54, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 20, ...Colors.shadow },
  shareButtonText: { color: 'white', fontSize: 16, fontWeight: "700" },
});
