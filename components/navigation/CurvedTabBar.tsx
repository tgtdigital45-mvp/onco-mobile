/**
 * CurvedTabBar — Glass Notch Tab Bar
 *
 * ZERO dependências nativas extras além do react-native padrão.
 * Compatível com Expo Go sem custom dev client.
 *
 * Usa apenas:
 *  - react-native/Animated (JS thread, funciona em Expo Go)
 *  - expo-blur (BlurView)
 *  - react-native-svg (SVG path do notch)
 *  - @expo/vector-icons
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  Dimensions,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';

// ─── Constantes de Layout ────────────────────────────────────
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BAR_MARGIN  = 16;
const BAR_WIDTH   = SCREEN_WIDTH - BAR_MARGIN * 2;
const TAB_COUNT   = 3;
const TAB_SEGMENT = BAR_WIDTH / TAB_COUNT;
const BAR_HEIGHT  = 74; // Aumentado levemente para melhor dimensionamento
const BAR_CORNER  = 32;
const NOTCH_HALF  = 36;   // metade da abertura do recorte no topo
const NOTCH_DEPTH = 30;   // profundidade da curva

// ─── Configuração das abas ────────────────────────────────────
export const CURVED_TABS = [
  { route: '/',              label: 'Resumo',      icon: 'heart',     color: '#FF2D55' },
  { route: '/exames',        label: 'Exames',      icon: 'file-text', color: '#A855F7' },
  { route: '/categorias',    label: 'Explorar',    icon: 'search',    color: '#34C759' },
] as const;

// ─── Gerador do SVG Path ─────────────────────────────────────
/**
 * Desenha a barra branca com um recorte (notch) Bezier cúbico
 * centrado em `cx` (coordenada X local da barra).
 */
function buildPath(cx: number): string {
  const W  = BAR_WIDTH;
  const H  = BAR_HEIGHT;
  const R  = BAR_CORNER;
  const nL = cx - NOTCH_HALF;         // X borda esquerda do notch
  const nR = cx + NOTCH_HALF;         // X borda direita do notch
  const t  = NOTCH_HALF * 0.55;       // tensão Bezier

  // Clamp para não sair da barra
  const safeL = Math.max(R + 2, nL);
  const safeR = Math.min(W - R - 2, nR);

  return [
    `M ${R} 0`,
    `L ${safeL} 0`,
    // Descida curva até o fundo do notch
    `C ${safeL + t} 0 ${cx - NOTCH_HALF * 0.2} ${NOTCH_DEPTH} ${cx} ${NOTCH_DEPTH}`,
    // Subida curva de volta ao topo
    `C ${cx + NOTCH_HALF * 0.2} ${NOTCH_DEPTH} ${safeR - t} 0 ${safeR} 0`,
    `L ${W - R} 0`,
    `Q ${W} 0 ${W} ${R}`,
    `L ${W} ${H} L 0 ${H} L 0 ${R}`,
    `Q 0 0 ${R} 0 Z`,
  ].join(' ');
}

// ─── Props ────────────────────────────────────────────────────
interface CurvedTabBarProps {
  activeIndex: number;
  onTabPress: (index: number, route: string) => void;
}

// ─── Componente Principal ─────────────────────────────────────
export function CurvedTabBar({ activeIndex, onTabPress }: CurvedTabBarProps) {
  // Valor animado JS-thread: posição X do centro do notch
  const notchAnim = useRef(
    new Animated.Value(TAB_SEGMENT * 0.5),
  ).current;

  // SVG path derivado do valor animado (atualizado via listener)
  const [svgPath, setSvgPath] = useState(
    () => buildPath(TAB_SEGMENT * 0.5),
  );

  // Conecta o listener para atualizar o path SVG durante a animação
  useEffect(() => {
    const id = notchAnim.addListener(({ value }) => {
      setSvgPath(buildPath(value));
    });
    return () => notchAnim.removeListener(id);
  }, [notchAnim]);

  // Anima para a nova posição quando activeIndex muda
  useEffect(() => {
    const target = TAB_SEGMENT * activeIndex + TAB_SEGMENT * 0.5;
    Animated.spring(notchAnim, {
      toValue: target,
      damping: 18,
      stiffness: 160,
      mass: 0.7,
      useNativeDriver: false, // necessário para o listener funcionar
    }).start();
  }, [activeIndex, notchAnim]);

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* ── Camada 1: Fundo fosco ───────────────────────── */}
      <BlurView
        intensity={55}
        tint="light"
        style={StyleSheet.absoluteFillObject}
      />

      {/* ── Camada 2: Máscara branca SVG com notch ──────── */}
      <Svg
        width={BAR_WIDTH}
        height={BAR_HEIGHT}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      >
        <Path d={svgPath} fill="rgba(255,255,255,0.93)" />
      </Svg>

      {/* ── Camada 3: Linha sutil no topo ───────────────── */}
      <View style={styles.topSeparator} pointerEvents="none" />

      {/* ── Camada 4: Ícones e labels ────────────────────── */}
      <View style={styles.tabsRow} pointerEvents="box-none">
        {CURVED_TABS.map((tab, index) => (
          <TabItem
            key={tab.route}
            tab={tab}
            index={index}
            isActive={index === activeIndex}
            notchAnim={notchAnim}
            onPress={() => onTabPress(index, tab.route)}
          />
        ))}
      </View>
    </View>
  );
}

// ─── Tab Item ─────────────────────────────────────────────────
interface TabItemProps {
  tab: typeof CURVED_TABS[number];
  index: number;
  isActive: boolean;
  notchAnim: Animated.Value;
  onPress: () => void;
}

function TabItem({ tab, index, isActive, notchAnim, onPress }: TabItemProps) {
  // Centro X desta aba dentro da barra
  const myCenter = TAB_SEGMENT * index + TAB_SEGMENT * 0.5;

  /**
   * Transforma o valor linear do notch (0..BAR_WIDTH) em translateY e scale
   * para ESTE ícone. Quando o notch está sobre esta aba, o ícone sobe.
   */
  const iconTranslateY = notchAnim.interpolate({
    inputRange: [
      myCenter - TAB_SEGMENT,
      myCenter,
      myCenter + TAB_SEGMENT,
    ],
    outputRange: [0, -14, 0],
    extrapolate: 'clamp',
  });

  const iconScale = notchAnim.interpolate({
    inputRange: [
      myCenter - TAB_SEGMENT,
      myCenter,
      myCenter + TAB_SEGMENT,
    ],
    outputRange: [1, 1.2, 1],
    extrapolate: 'clamp',
  });

  // Label some quando o ícone está no notch (ícone ocupa o espaço)
  const labelOpacity = notchAnim.interpolate({
    inputRange: [
      myCenter - TAB_SEGMENT * 0.5,
      myCenter,
      myCenter + TAB_SEGMENT * 0.5,
    ],
    outputRange: [1, 0, 1],
    extrapolate: 'clamp',
  });

  const labelTranslateY = notchAnim.interpolate({
    inputRange: [
      myCenter - TAB_SEGMENT * 0.5,
      myCenter,
      myCenter + TAB_SEGMENT * 0.5,
    ],
    outputRange: [0, 5, 0],
    extrapolate: 'clamp',
  });

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected: isActive }}
    >
      {/* Ícone: sobe para dentro do notch quando ativo */}
      <Animated.View
        style={[
          styles.iconWrapper,
          {
            transform: [
              { translateY: iconTranslateY },
              { scale: iconScale },
            ],
          },
        ]}
      >
        <Feather
          name={tab.icon as any}
          size={24}
          color={isActive ? tab.color : '#8E8E93'}
        />
      </Animated.View>

      {/* Label: desaparece quando ativa */}
      <Animated.Text
        style={[
          styles.tabLabel,
          {
            color: isActive ? tab.color : '#8E8E93',
            opacity: labelOpacity,
            transform: [{ translateY: labelTranslateY }],
          },
        ]}
        numberOfLines={1}
      >
        {tab.label}
      </Animated.Text>
    </TouchableOpacity>
  );
}

// ─── Estilos ──────────────────────────────────────────────────
const BOTTOM_INSET = Platform.OS === 'ios' ? 34 : 18;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: BOTTOM_INSET,
    left: BAR_MARGIN,
    right: BAR_MARGIN,
    width: BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: BAR_CORNER,
    // overflow: 'hidden' removido para permitir que ícones flutuem fora da barra se necessário
    // Sombra
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 20,
  },
  topSeparator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: 48,
    gap: 2,
    paddingBottom: 2,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
