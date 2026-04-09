import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Easing,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import { Heart, Activity, Pill, Users, ChevronRight } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SW } = Dimensions.get('window');

interface OnboardingViewProps {
  userId: string;
  onComplete: () => void;
}

const SLIDES = [
  {
    id: 'welcome',
    title: 'Sua jornada de tratamento organizada e segura.',
    icon: Heart,
    color: Colors.danger,
    bg: '#FFF5F7',
  },
  {
    id: 'cycles',
    title: 'Acompanhe cada fase do seu tratamento.',
    icon: Activity,
    color: Colors.success,
    bg: '#F2FBF4',
  },
  {
    id: 'meds',
    title: 'Receba lembretes e registre sua adesão.',
    icon: Pill,
    color: Colors.warning,
    bg: '#FFF9F2',
  },
  {
    id: 'community',
    title: 'Monitore como você se sente diariamente.',
    icon: Users,
    color: '#5856D6',
    bg: '#F5F5FF',
  },
];

export function OnboardingView({ userId, onComplete }: OnboardingViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pagerRef = useRef<PagerView>(null);

  // Animated values para fade + slide — sem Reanimated, funciona no Expo Go
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Reset antes de animar
    opacity.setValue(0);
    translateY.setValue(24);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeIndex]);

  const handleNext = async () => {
    if (activeIndex < SLIDES.length - 1) {
      pagerRef.current?.setPage(activeIndex + 1);
    } else {
      try {
        await AsyncStorage.setItem(`onboarding_completed_${userId}`, 'true');
      } catch (_) {
        // continua mesmo se AsyncStorage falhar
      }
      onComplete();
    }
  };

  const currentSlide = SLIDES[activeIndex];

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setActiveIndex(e.nativeEvent.position)}
        scrollEnabled={false}
      >
        {SLIDES.map((slide) => {
          const Icon = slide.icon;
          return (
            <View key={slide.id} style={[styles.page, { backgroundColor: slide.bg }]}>
              <SafeAreaView style={styles.content}>
                {/* Ícone central */}
                <Animated.View
                  style={[
                    styles.illustrationContainer,
                    { opacity, transform: [{ translateY }] },
                  ]}
                >
                  <View style={[styles.iconCircle, { backgroundColor: slide.color + '18' }]}>
                    <Icon size={88} color={slide.color} strokeWidth={2} />
                  </View>
                </Animated.View>

                {/* Texto */}
                <Animated.View
                  style={[
                    styles.textContainer,
                    { opacity, transform: [{ translateY }] },
                  ]}
                >
                  <Text style={styles.title}>{slide.title}</Text>
                </Animated.View>
              </SafeAreaView>
            </View>
          );
        })}
      </PagerView>

      {/* Footer fixo */}
      <View style={styles.footer}>
        {/* Indicadores de progresso */}
        <View style={styles.dotsContainer}>
          {SLIDES.map((slide, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    activeIndex === index ? currentSlide.color : Colors.border,
                  width: activeIndex === index ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        {/* Botão de ação */}
        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.85}
          style={[styles.button, { backgroundColor: currentSlide.color }]}
        >
          <Text style={styles.buttonText}>
            {activeIndex === SLIDES.length - 1 ? 'Começar' : 'Continuar'}
          </Text>
          {activeIndex < SLIDES.length - 1 && (
            <ChevronRight size={20} color="white" />
          )}
        </TouchableOpacity>

        {/* Skip apenas nos primeiros slides */}
        {activeIndex < SLIDES.length - 1 && (
          <TouchableOpacity onPress={handleNext} style={styles.skipBtn}>
            <Text style={styles.skipText}>Pular</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: 180, // espaço para o footer
  },
  illustrationContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  title: {
    fontSize: Typography['3xl'],
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -1,
    lineHeight: 42,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 48,
    paddingTop: 24,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    marginBottom: 28,
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  button: {
    width: '100%',
    height: 60,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 4,
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.base,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  skipBtn: {
    marginTop: 16,
    paddingVertical: 8,
  },
  skipText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
