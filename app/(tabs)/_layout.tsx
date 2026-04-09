import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';
import { AppleSheetsPager } from '@/components/navigation/AppleSheetsPager';
import { CurvedTabBar } from '@/components/navigation/CurvedTabBar';

import { Slot } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingView } from '@/components/OnboardingView';
import { Modal, DeviceEventEmitter } from 'react-native';


/**
 * TabsLayout — Arquitetura Estável + CurvedTabBar
 *
 * O estado `activeIndex` é a única fonte de verdade para qual aba está visível.
 * O AppleSheetsPager recebe esse índice e o CurvedTabBar recebe o callback
 * que o usuário usa para mudar de aba — sem usePathname() aqui, sem loops.
 */
export default function TabsLayout() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { user } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    // Escuta eventos de navegação interna (ex: de Categorias para Medicamentos)
    const sub = DeviceEventEmitter.addListener('NAV_TO_INDEX', (index: number) => {
      setActiveIndex(index);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    async function checkOnboarding() {
      if (!user?.id) return;
      try {
        const completed = await AsyncStorage.getItem(`onboarding_completed_${user.id}`);
        setShowOnboarding(completed !== 'true');
      } catch (e) {
        setShowOnboarding(false);
      }
    }
    checkOnboarding();
  }, [user?.id]);

  const handleTabPress = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);


  return (
    <View style={styles.container}>
      <AppleSheetsPager
        activeIndex={activeIndex}
        onIndexChange={setActiveIndex}
      />
      <CurvedTabBar
        activeIndex={Math.min(activeIndex, 2)}
        onTabPress={handleTabPress}
      />
      {/* 
          CORREÇÃO TERCEIRA CAMADA: 
          O Slot é necessário para o registro de rotas, mas o ocultamos totalmente 
          para que não renderize nada atrás do Pager.
      */}
      <View style={styles.hiddenSlot}>
        <Slot />
      </View>

      {/* Onboarding Overlay */}
      {showOnboarding && user && (
        <Modal visible={showOnboarding} animationType="fade" transparent={false}>
          <OnboardingView 
            userId={user.id} 
            onComplete={() => setShowOnboarding(false)} 
          />
        </Modal>
      )}
    </View>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F2F2F7',
  },
  hiddenSlot: {
    position: 'absolute',
    width: 0,
    height: 0,
    opacity: 0,
    display: 'none',
    overflow: 'hidden',
  },
});
