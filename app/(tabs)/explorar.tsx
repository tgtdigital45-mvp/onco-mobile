import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Platform,
  TextInput,
  TouchableOpacity,
  Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Spacing, Radius } from "@/constants/theme";
import { Feather, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

const HEALTH_CATEGORIES = [
  { id: "1", title: "Exames", icon: "file-text", color: "#3B82F6", type: "feather" },
  { id: "2", title: "Medicamentos", icon: "pill", color: "#3B82F6", type: "material" },
  { id: "3", title: "Nutrição", icon: "utensils", color: "#10B981", type: "fa5" },
  { id: "4", title: "Sintomas", icon: "auto-fix", color: "#F59E0B", type: "material" },
  { id: "5", title: "Agendamentos", icon: "calendar", color: "#A855F7", type: "feather" },
  { id: "6", title: "Ciclo de quimioterapia", icon: "zap", color: "#EF4444", type: "feather" },
  { id: "7", title: "Atividade", icon: "activity", color: "#EF4444", type: "feather" },
  { id: "8", title: "Sinais vitais", icon: "heart", color: "#EF4444", type: "feather" },
];

export default function ExplorarScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={['#F8F9FF', '#FDF2F8']} 
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.mainTitle}>Explorar</Text>

          {/* Categorias de Saúde */}
          <Text style={styles.sectionTitle}>Categorias de Saúde</Text>
          <View style={styles.categoriesCard}>
            {HEALTH_CATEGORIES.map((cat, index) => (
              <View key={cat.id}>
                <TouchableOpacity style={styles.categoryRow}>
                  <View style={styles.categoryIconBox}>
                    {cat.type === "feather" && <Feather name={cat.icon as any} size={18} color={cat.color} />}
                    {cat.type === "material" && <MaterialCommunityIcons name={cat.icon as any} size={20} color={cat.color} />}
                    {cat.type === "fa5" && <FontAwesome5 name={cat.icon} size={16} color={cat.color} />}
                    <Text style={styles.categoryTitle}>{cat.title}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color="#C7C7CC" />
                </TouchableOpacity>
                {index < HEALTH_CATEGORIES.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>

          {/* Compartilhamento de Saúde */}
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

          <View style={{ height: 140 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Floating Search Navbar */}
      <View style={styles.floatingNavContainer}>
        <TouchableOpacity style={styles.heartButton}>
          <Feather name="heart" size={24} color="black" />
        </TouchableOpacity>
        
        <View style={styles.searchBarContainer}>
          <Feather name="search" size={18} color="#8E8E93" style={styles.searchIcon} />
          <TextInput 
            placeholder="Buscar" 
            placeholderTextColor="#8E8E93"
            style={styles.searchInput}
          />
          <Feather name="mic" size={18} color="#8E8E93" style={styles.micIcon} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  safe: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  mainTitle: {
    fontSize: 34,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  categoriesCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    paddingHorizontal: 16,
    marginBottom: 40,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
      },
      android: {
        elevation: 2,
      }
    }),
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },
  categoryIconBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  categoryTitle: {
    fontSize: 17,
    fontWeight: "500",
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 32,
  },
  // Sharing Section
  sharingSection: {
    alignItems: "center",
    paddingHorizontal: 10,
  },
  sharingIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3E8FF',
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  sharingTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 24,
  },
  sharingItem: {
    flexDirection: "row",
    marginBottom: 20,
    width: '100%',
  },
  sharingItemIcon: {
    width: 32,
    paddingTop: 2,
  },
  sharingItemText: {
    flex: 1,
  },
  sharingItemTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  sharingItemSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  shareButton: {
    backgroundColor: '#3B82F6',
    width: '100%',
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    ...Colors.shadow,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: "700",
  },
  // Floating Nav
  floatingNavContainer: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  heartButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'white',
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      }
    }),
  },
  searchBarContainer: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'white',
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      }
    }),
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  micIcon: {
    marginLeft: 8,
  }
});
