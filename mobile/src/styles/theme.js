export const theme = {
  colors: {
    primary: '#006D77', // Deep Teal - Professional & Financial
    secondary: '#83C5BE', // Soft Mint - Calming
    accent: '#E29578', // Terracotta/Bronze - Wealth Accent
    background: '#EDF6F9', // Very Light Blue/White - Clean
    surface: '#FFFFFF', // Pure White
    surfaceLight: '#F8F9FA', // Off-white
    text: '#264653', // Dark Navy - High Contrast
    textSecondary: '#6B705C', // Olive Grey
    border: '#E1E4E8', // Light Grey
    error: '#E63946', // Energetic Red
    success: '#2A9D8F', // Persian Green
    warning: '#E9C46A', // Sand Gold
  },
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold', color: '#264653' },
    h2: { fontSize: 24, fontWeight: 'bold', color: '#264653' },
    h3: { fontSize: 20, fontWeight: '600', color: '#264653' },
    body: { fontSize: 16, color: '#264653' },
    caption: { fontSize: 12, color: '#6B705C' },
  },
  borderRadius: {
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
  },
  shadows: {
    default: {
      shadowColor: '#264653',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
    },
    glow: {
      shadowColor: '#2A9D8F',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    }
  }
};
