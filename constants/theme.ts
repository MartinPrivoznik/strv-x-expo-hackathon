import { Platform } from 'react-native';

const palette = {
  bone: '#FAF8F4',
  bone2: '#F1EEE6',
  bone3: '#E5E1D7',
  paper: '#FFFFFF',
  ink: '#0F0E0C',
  inkSoft: '#1F1D1A',
  graphite: '#3A3833',
  smoke: '#6E6B65',
  ash: '#A8A49A',
  hairline: 'rgba(15, 14, 12, 0.08)',
  hairlineStrong: 'rgba(15, 14, 12, 0.16)',

  ember: '#E26B3A',
  emberSoft: '#F08D5F',

  // legacy (still used by tea screens until redesign)
  clay: '#C97D60',
  clayDark: '#A85E43',
  gold: '#D4A574',

  // dark mode neutrals
  abyss: '#0C0B0A',
  shadow: '#15140F',
  shadow2: '#1F1E1A',
  hairlineDark: 'rgba(250, 248, 244, 0.08)',
  hairlineDarkStrong: 'rgba(250, 248, 244, 0.16)',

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
    primary: palette.ink,
    primaryAccent: palette.inkSoft,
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
    primary: palette.bone,
    primaryAccent: palette.bone2,
    accent: palette.ember,
    accentSoft: palette.emberSoft,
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
  sm: 6,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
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
