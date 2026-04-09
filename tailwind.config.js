/** @type {import('tailwindcss').Config} */
module.exports = {
  // Nativewind precisa de todos os ficheiros que usam className
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Cores Apple Health
        primary: {
          50: "#E5F1FF",
          500: "#007AFF",
          600: "#0066CC",
        },
        health: {
          50: "#FFEBEE",
          500: "#FF2D55",
        },
        system: {
          background: "#F2F2F7",
          gray: "#8E8E93",
          gray2: "#AEAEB2",
          gray3: "#C6C6C8",
        },
      },
      fontFamily: {
        sans: ["Inter", "System"],
      },
      fontSize: {
        // Tamanhos mínimos para pacientes oncológicos
        "base": ["16px", "24px"],
        "lg": ["18px", "28px"],
        "xl": ["20px", "30px"],
        "2xl": ["24px", "32px"],
        "3xl": ["30px", "38px"],
      },
      spacing: {
        "touch": "48px", // Área mínima de toque (WCAG)
      },
    },
  },
  plugins: [],
};
