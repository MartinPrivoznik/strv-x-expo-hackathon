import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, Type } from '@/constants/theme';
import { useThemePalette } from '@/components/ui/screen';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'small' | 'micro' | 'eyebrow';

type Props = TextProps & {
  variant?: Variant;
  muted?: boolean;
  serif?: boolean;
  rounded?: boolean;
  align?: 'left' | 'center' | 'right';
  color?: string;
};

export function ThemedText({
  variant = 'body',
  muted,
  serif,
  rounded,
  align,
  color,
  style,
  ...rest
}: Props) {
  const palette = useThemePalette();
  const resolved = color ?? (muted ? palette.textMuted : palette.text);

  return (
    <Text
      style={[
        styles[variant],
        serif && { fontFamily: Fonts.serif },
        rounded && { fontFamily: Fonts.rounded },
        { color: resolved },
        align && { textAlign: align },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontSize: Type.display, lineHeight: Type.display * 1.05, fontWeight: '700', letterSpacing: -0.5 },
  title: { fontSize: Type.title, lineHeight: Type.title * 1.15, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: Type.subtitle, lineHeight: Type.subtitle * 1.3, fontWeight: '600' },
  body: { fontSize: Type.body, lineHeight: Type.body * 1.45 },
  small: { fontSize: Type.small, lineHeight: Type.small * 1.4 },
  micro: { fontSize: Type.micro, lineHeight: Type.micro * 1.3 },
  eyebrow: { fontSize: Type.micro, lineHeight: Type.micro * 1.3, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '600' },
});
