// Constantes de design do sistema Onco
// Foco em acessibilidade para pacientes oncológicos

export const Colors = {
  // Cores Base Apple Health
  primary: "#007AFF", // Azul iOS
  primaryLight: "#E5F1FF",
  primaryDark: "#0056B3",

  danger: "#FF2D55", // Vermelho Saúde/Medicação
  dangerLight: "#FFEBEE",
  dangerDark: "#D00036",

  success: "#34C759", // Verde Apple
  successLight: "#E8F9ED",

  warning: "#FF9500", // Laranja Apple
  warningLight: "#FFF4E5",

  // Tons Neutros e Superfícies
  surface: "#FFFFFF",
  surfaceDark: "#F2F2F7", // System Gray 6
  border: "#C6C6C8", // System Gray 4
  
  textPrimary: "#000000",
  textSecondary: "#8E8E93", // System Gray
  textDisabled: "#AEAEB2",
  
  white: "#FFFFFF",
  background: "#F2F2F7", // Cor de fundo padrão iOS Health

  // Glassmorphism Meta
  glass: {
    background: "rgba(255, 255, 255, 0.7)",
    border: "rgba(255, 255, 255, 0.3)",
  },

  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

export const Typography = {
  // Mínimo 16px — WCAG + Chemo Brain
  xs: 14,
  sm: 16,
  base: 18,
  lg: 20,
  xl: 24,
  "2xl": 28,
  "3xl": 34,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  touch: 48, // Área mínima de toque WCAG
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;
