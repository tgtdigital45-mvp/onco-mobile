import React, { useRef, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import PagerView from 'react-native-pager-view';

// Telas Premium
import DashboardScreen   from '../screens/DashboardScreen';
import MedicamentosScreen from '../../app/(tabs)/medicamentos';
import ExamesScreen      from '../screens/ExamesScreen';
import SintomasScreen    from '../screens/SintomasScreen';
import CategoriasScreen  from '../screens/CategoriasScreen';
import NutricaoScreen    from '../screens/NutricaoScreen';
import CiclosScreen      from '../../app/(tabs)/ciclos';

interface AppleSheetsPagerProps {
  activeIndex: number;
  onIndexChange: (index: number) => void;
}

/**
 * AppleSheetsPager — Pager desacoplado do router
 *
 * PRINCÍPIO ANTI-LOOP:
 * - NÃO usa usePathname() / router aqui.
 * - Recebe `activeIndex` como prop (fonte de verdade: TabsLayout).
 * - Quando o usuário faz swipe, chama `onIndexChange` para que
 *   o layout atualize o estado e sincronize a CurvedTabBar.
 * - `isUserSwiping` previne que o useEffect chame setPage()
 *   durante um gesto físico activo.
 *
 * Telas (índice):
 *  0 → Resumo     (Dashboard)
 *  1 → Medicamentos
 *  2 → Exames
 *  3 → Sintomas
 *  4 → Nutrição
 *  5 → Ciclos
 */
export function AppleSheetsPager({ activeIndex, onIndexChange }: AppleSheetsPagerProps) {
  const pagerRef      = useRef<PagerView>(null);
  const isUserSwiping = useRef(false);
  const lastSetIndex  = useRef(activeIndex);

  // Programaticamente move o pager quando activeIndex muda (via CurvedTabBar)
  useEffect(() => {
    if (isUserSwiping.current) return;
    if (activeIndex === lastSetIndex.current) return;

    lastSetIndex.current = activeIndex;
    pagerRef.current?.setPage(activeIndex);
  }, [activeIndex]);

  const onPageScrollStateChanged = useCallback((e: any) => {
    isUserSwiping.current = e.nativeEvent.pageScrollState !== 'idle';
  }, []);

  const onPageSelected = useCallback((e: any) => {
    const newIndex: number = e.nativeEvent.position;
    lastSetIndex.current   = newIndex;

    // Só notifica o layout se foi um swipe do usuário
    if (isUserSwiping.current) {
      onIndexChange(newIndex);
    }
  }, [onIndexChange]);

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={activeIndex}
        onPageSelected={onPageSelected}
        onPageScrollStateChanged={onPageScrollStateChanged}
        overScrollMode="never"
        offscreenPageLimit={3}
      >
        {/* 0 — Resumo */}
        <View key="dash" style={styles.page}>
          <DashboardScreen />
        </View>

        {/* 1 — Exames */}
        <View key="exams" style={styles.page}>
          <ExamesScreen />
        </View>

        {/* 2 — Explorar */}
        <View key="cat" style={styles.page}>
          <CategoriasScreen />
        </View>

        {/* 3 — Medicamentos (Acessado via Explorar) */}
        <View key="meds" style={styles.page}>
          <MedicamentosScreen />
        </View>

        {/* 4 — Sintomas (Acessado via Explorar) */}
        <View key="symp" style={styles.page}>
          <SintomasScreen />
        </View>

        {/* 5 — Nutrição (Acessado via Explorar) */}
        <View key="nutr" style={styles.page}>
          <NutricaoScreen />
        </View>

        {/* 6 — Ciclos (Acessado via Explorar) */}
        <View key="cicl" style={styles.page}>
          <CiclosScreen />
        </View>
      </PagerView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  pager:     { flex: 1 },
  page:      { flex: 1, backgroundColor: '#F2F2F7' },
});
