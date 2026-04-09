import React from "react";
import { Dimensions, View } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { useRouter, usePathname } from "expo-router";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  runOnJS 
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const SWIPE_THRESHOLD = width * 0.25;

export function TabsSwipeContainer({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const translateX = useSharedValue(0);

  // Rotas que suportam o swipe
  const SWIPEABLE_ROUTES = ["/", "/exames", "/categorias", "/index"];

  const navigate = (path: string) => {
    translateX.value = 0; // Reseta antes de navegar
    router.replace(path as any);
  };

  const gesture = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .onUpdate((event) => {
      // Limita o movimento visual para dar resistência
      translateX.value = event.translationX * 0.4;
    })
    .onEnd((event) => {
      const { translationX, velocityX } = event;
      const isFastSwipe = Math.abs(velocityX) > 800;
      
      let targetPath = null;

      // Swipe para Direita (Dedo: L -> R) -> VOLTAR
      if (translationX > SWIPE_THRESHOLD || (translationX > 50 && velocityX > 800)) {
        if (pathname === "/exames") targetPath = "/(tabs)/";
        else if (pathname === "/categorias") targetPath = "/(tabs)/";
      } 
      // Swipe para Esquerda (Dedo: R -> L) -> PRÓXIMA
      else if (translationX < -SWIPE_THRESHOLD || (translationX < -50 && velocityX < -800)) {
        if (pathname === "/" || pathname === "/index") targetPath = "/(tabs)/exames";
        else if (pathname === "/exames") targetPath = "/(tabs)/categorias";
      }

      if (targetPath) {
        runOnJS(navigate)(targetPath);
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    flex: 1,
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={animatedStyle}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
