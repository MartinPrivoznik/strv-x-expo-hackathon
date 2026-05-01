import { Platform } from 'react-native';

const palette = {
  cream: '#F5EFE6',
  creamMuted: '#EAE2D4',
  parchment: '#FBF7F0',
  charcoal: '#2A2622',
  charcoalSoft: '#3D3833',
  ink: '#1A1715',
  terracotta: '#B5573A',
  terracottaSoft: '#D17A5C',
  jade: '#4F6B53',
  jadeSoft: '#6F8B72',
  amber: '#C68B3A',
  taupe: '#7A6F62',
  taupeMuted: '#A89D8E',
  ash: '#0F0D0B',
  ashSoft: '#1F1B17',
  border: '#D8CFBF',
  borderDark: '#3A332C',
  danger: '#A8392B',
  dangerSoft: '#C75A4B',
  success: '#4F6B53',
};

export const Colors = {
  light: {
    text: palette.charcoal,
    textMuted: palette.taupe,
    background: palette.parchment,
    surface: palette.cream,
    surfaceMuted: palette.creamMuted,
    primary: palette.terracotta,
    primaryText: '#FFFFFF',
    accent: palette.jade,
    border: palette.border,
    icon: palette.taupe,
    tint: palette.terracotta,
    tabIconDefault: palette.taupe,
    tabIconSelected: palette.terracotta,
    danger: palette.danger,
    success: palette.success,
    warning: palette.amber,
  },
  dark: {
    text: palette.cream,
    textMuted: palette.taupeMuted,
    background: palette.ash,
    surface: palette.ashSoft,
    surfaceMuted: palette.charcoalSoft,
    primary: palette.terracottaSoft,
    primaryText: palette.ink,
    accent: palette.jadeSoft,
    border: palette.borderDark,
    icon: palette.taupeMuted,
    tint: palette.terracottaSoft,
    tabIconDefault: palette.taupeMuted,
    tabIconSelected: palette.terracottaSoft,
    danger: palette.dangerSoft,
    success: palette.jadeSoft,
    warning: palette.amber,
  },
};

export type ColorName = keyof typeof Colors.light;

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
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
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
});
