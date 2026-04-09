import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, Dimensions, TextInput } from "react-native";
import { BlurView } from "expo-blur";
import { useRouter, useSegments } from "expo-router";
import { Colors } from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

export type TabRoute = {
  name: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
};

const ROUTES: TabRoute[] = [
  { name: "index", label: "Resumo", icon: "heart" },
  { name: "exames", label: "Exames", icon: "file-text" },
];

export function PillNavbar() {
  const router = useRouter();
  const segments = useSegments();
  
  const currentTab = segments[segments.length - 1] || "index";
  const isExplore = currentTab === "categorias";

  if (isExplore) {
    return (
      <View style={styles.container}>
        <View style={styles.exploreNav}>
          <TouchableOpacity 
            style={[styles.circleButton, styles.glassEffect]} 
            activeOpacity={0.8}
            onPress={() => {
              if ((segments[segments.length - 1] || "index") !== "index") {
                router.replace("/");
              }
            }}
          >
            <Feather name="heart" size={22} color={Colors.primary} />
          </TouchableOpacity>
          
          <BlurView intensity={60} tint="light" style={styles.searchBarContainer}>
            <Feather name="search" size={18} color="#8E8E93" style={styles.searchIcon} />
            <TextInput 
              placeholder="Buscar" 
              placeholderTextColor="#8E8E93"
              style={styles.searchInput}
            />
            <Feather name="mic" size={18} color="#8E8E93" style={styles.micIcon} />
          </BlurView>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Brilho Azul de Fundo (Glow Effect) */}
      <LinearGradient
        colors={['rgba(0, 122, 255, 0.25)', 'transparent']}
        style={styles.glowBackground}
      />

      <View style={styles.flexRow}>
        {/* Pill Principal - Glassmorphism */}
        <BlurView intensity={90} tint="light" style={styles.mainPill}>
          {ROUTES.map((route) => {
            const isActive = currentTab === route.name || (route.name === 'index' && (currentTab === '' || currentTab === '(tabs)'));

            return (
              <TouchableOpacity
                key={route.name}
                onPress={() => {
                  if (isActive) return; // Evita re-navegação na mesma aba
                  if (route.name === "index") {
                    router.replace("/");
                  } else {
                    router.replace(`/${route.name}` as any);
                  }
                }}
                style={[
                  styles.tabItem,
                  isActive && styles.activeTabBg
                ]}
                activeOpacity={0.7}
              >
                <Feather 
                  name={route.icon as any}
                  size={22} 
                  color={isActive ? "#007AFF" : "#8E8E93"} 
                />
                <Text style={[
                  styles.tabLabel, 
                  { color: isActive ? "#007AFF" : "#8E8E93" }
                ]}>
                  {route.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </BlurView>

        {/* Botão de Busca Separado */}
        <TouchableOpacity
          onPress={() => {
            if (currentTab !== 'categorias') {
              router.replace("/categorias" as any);
            }
          }}
          activeOpacity={0.8}
          style={styles.searchCircleWrapper}
        >
          <BlurView intensity={90} tint="light" style={styles.searchCircle}>
            <Feather name="search" size={24} color="#000" />
          </BlurView>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 34,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    zIndex: 1000,
  },
  glowBackground: {
    position: 'absolute',
    bottom: -10,
    width: width * 0.85,
    height: 70,
    backgroundColor: 'rgba(0, 122, 255, 0.15)',
    borderRadius: 40,
    blurRadius: 40, // Obs: blurRadius não existe em View padrão React Native, usaremos shadow + opacity
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 25,
    elevation: 5,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mainPill: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.75)",
    borderRadius: 40,
    padding: 6,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  tabItem: {
    flexDirection: 'column',
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    height: '100%',
    borderRadius: 32,
    gap: 2,
  },
  activeTabBg: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2,
  },
  searchCircleWrapper: {
    borderRadius: 40,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  searchCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  // Sub-estilos para modo Explore
  exploreNav: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: 12,
  },
  circleButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  glassEffect: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  searchBarContainer: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 17, color: Colors.textPrimary },
  micIcon: { marginLeft: 8 },
});

