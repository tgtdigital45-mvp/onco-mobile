# 📱 Aura Mobile - Companion Oncológico

Interface multiplataforma desenhada para proporcionar suporte, clareza e acompanhamento em tempo real para pacientes oncológicos. Focado em UX de alta fidelidade (Pixel Perfect) e acessibilidade.

---

## 🎨 Design & UX
O Aura Mobile utiliza um **Design System Customizado** baseado nos princípios do iOS Health:
- **PillNavbar**: Uma barra de navegação flutuante que se adapta contextualmente à tela ativa.
- **Glassmorphism**: Uso de `BlurView` e transparências para um visual premium.
- **Bento Grids**: Organização de informações em cards limpos e categorizados.

---

## 🚀 Tecnologias e Stack
- **Framework**: React Native + Expo (SDK 50+)
- **Navegação**: Expo Router (File-based Routing)
- **Animações**: Lottie + Micro-interações nativas
- **Styling**: Vanilla CSS-in-JS (Performance e Controle Total)
- **Ícones**: Feather, FontAwesome5, MaterialCommunityIcons

---

## 📂 Estrutura de Pastas
- `/app/`: Rotas e telas do aplicativo (index, exames, explorar, etc.).
- `/components/`: Componentes atômicos e complexos (UI/PillNavbar).
- `/constants/`: Tokens de design (Cores, Espaçamento, Tipografia).
- `/assets/`: Imagens, logos e animações lottie.

---

## 🛠️ Configuração Inicial

### 1. Instalação de Dependências
```bash
npm install
```

### 2. Configuração do Ambiente
Crie um arquivo `.env` na raiz com o endereço da API:
```env
EXPO_PUBLIC_API_URL="http://seu-ip:3000"
```

### 3. Execução
Para rodar em modo desenvolvimento com limpeza de cache:
```bash
npx expo start -c
```

---

## ✨ Funcionalidades Principais
- **Resumo Inteligente**: Home dinâmica com visão geral do tratamento.
- **Centro de Exames**: Gestão de laudos com análise de IA integrada.
- **Explorar Dinâmico**: Descoberta de recursos com navbar adaptativa.
- **Diário de Sintomas**: Log rápido e visual de bem-estar.

---

## 📐 Padrões de Código
- **Componentes Funcionais**: Sempre utilize Hooks para gestão de estado.
- **Theming**: Todas as cores e medidas devem vir de `@/constants/theme`.
- **Pixel Perfect**: Antes de finalizar uma tela, valide contra as referências de design em `720x1600`.

---

> **Desenvolvido com ❤️ para fazer a diferença na jornada do paciente.**
