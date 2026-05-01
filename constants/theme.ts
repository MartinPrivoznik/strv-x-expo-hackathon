import { Platform, type ViewStyle } from 'react-native';

const palette = {
  // Beige — warm cream paper, the brand background
  bone: '#F5EDE0',
  bone2: '#EBDFCC',
  bone3: '#DECDB4',
  paper: '#FBF6EC',
  ink: '#2A1410',
  inkSoft: '#3A1F18',
  graphite: '#4A2922',
  smoke: '#7A5C53',
  ash: '#B5938A',
  hairline: 'rgba(42, 20, 16, 0.08)',
  hairlineStrong: 'rgba(42, 20, 16, 0.18)',

  // Brand red — Klub Čajovna signature
  ember: '#B8362E',
  emberSoft: '#D55045',

  // legacy (still used by tea screens until redesign)
  clay: '#C97D60',
  clayDark: '#A85E43',
  gold: '#D4A574',

  // dark mode neutrals — warm browns rather than pure black
  abyss: '#1A0D0A',
  shadow: '#241510',
  shadow2: '#301E18',
  hairlineDark: 'rgba(245, 237, 224, 0.08)',
  hairlineDarkStrong: 'rgba(245, 237, 224, 0.18)',

  // ingredient hues — desaturated, modern
  apple: '#9CB87A',
  mango: '#E0A046',
  lemon: '#D9C24E',
  grape: '#7A6BA0',
  strawberry: '#D45D6B',
  peach: '#E8A481',
  watermelon: '#D77685',
  blueberry: '#5C7AA8',
  mint: '#7FB893',
  basil: '#5A8C5F',
  ice: '#B8D5E0',
  eucalyptus: '#A2C5B0',
};

export const Colors = {
  light: {
    text: palette.ink,
    textMuted: palette.smoke,
    background: palette.bone,
    surface: palette.paper,
    surfaceAlt: palette.bone2,
    surfaceMuted: palette.bone3,
    border: palette.hairline,
    borderStrong: palette.hairlineStrong,
    primary: palette.ember,
    primaryAccent: palette.emberSoft,
    accent: palette.ember,
    accentSoft: palette.emberSoft,
    gold: palette.gold,
    danger: '#B0463E',
    tint: palette.ink,
    icon: palette.smoke,
    tabIconDefault: palette.smoke,
    tabIconSelected: palette.ink,
  },
  dark: {
    text: palette.bone,
    textMuted: palette.ash,
    background: palette.abyss,
    surface: palette.shadow,
    surfaceAlt: palette.shadow2,
    surfaceMuted: palette.shadow2,
    border: palette.hairlineDark,
    borderStrong: palette.hairlineDarkStrong,
    primary: palette.emberSoft,
    primaryAccent: palette.ember,
    accent: palette.emberSoft,
    accentSoft: palette.ember,
    gold: palette.gold,
    danger: '#D4685F',
    tint: palette.bone,
    icon: palette.ash,
    tabIconDefault: palette.ash,
    tabIconSelected: palette.bone,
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
  lg: 20,
  xl: 28,
  xxl: 36,
  pill: 999,
};

/**
 * iOS-style elevation tokens. Keep usage subtle — heavy shadows look cheap.
 */
export const Shadow: Record<'sm' | 'md' | 'lg', ViewStyle> = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 14,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 28,
    elevation: 10,
  },
};

export const Type = {
  display: 36,
  title: 24,
  subtitle: 18,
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
