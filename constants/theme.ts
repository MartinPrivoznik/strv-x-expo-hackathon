import { Platform } from 'react-native';

const palette = {
  cream: '#F4ECDB',
  creamSoft: '#EFE3CB',
  parchment: '#FAF4E7',
  ink: '#1F1B16',
  inkSoft: '#3A2F25',
  bark: '#5C4A3A',
  clay: '#C97D60',
  clayDark: '#A85E43',
  matcha: '#3F5A45',
  matchaDark: '#2D4231',
  gold: '#D4A574',
  goldSoft: '#E5C28F',
  smoke: 'rgba(60, 50, 40, 0.35)',
  shadow: 'rgba(20, 14, 6, 0.18)',

  apple: '#A6C36F',
  mango: '#F2B33D',
  lemon: '#F4DD61',
  grape: '#7E5BA6',
  strawberry: '#D45D6B',
  mint: '#7FB893',
  ice: '#CFE3EE',
};

export const Colors = {
  light: {
    text: palette.ink,
    textMuted: palette.bark,
    background: palette.cream,
    surface: palette.parchment,
    surfaceAlt: palette.creamSoft,
    border: 'rgba(31, 27, 22, 0.10)',
    primary: palette.matcha,
    primaryAccent: palette.matchaDark,
    accent: palette.clay,
    gold: palette.gold,
    danger: '#B0463E',
    tint: palette.matcha,
    icon: palette.bark,
    tabIconDefault: palette.bark,
    tabIconSelected: palette.matcha,
  },
  dark: {
    text: palette.parchment,
    textMuted: '#B8A98F',
    background: '#181410',
    surface: '#221C16',
    surfaceAlt: '#2B231C',
    border: 'rgba(244, 236, 219, 0.08)',
    primary: palette.gold,
    primaryAccent: palette.goldSoft,
    accent: palette.clay,
    gold: palette.gold,
    danger: '#D4685F',
    tint: palette.gold,
    icon: '#B8A98F',
    tabIconDefault: '#B8A98F',
    tabIconSelected: palette.gold,
  },
};

export const Palette = palette;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const Radius = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 32,
  pill: 999,
};

export const Type = {
  display: 40,
  title: 28,
  subtitle: 20,
  body: 16,
  small: 14,
  micro: 12,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
})!;
