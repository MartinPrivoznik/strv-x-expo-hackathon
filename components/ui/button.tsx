import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  hapticOnPress?: keyof typeof haptics | null;
  leading?: ReactNode;
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  hapticOnPress = 'light',
  leading,
  style,
}: ButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const isDisabled = disabled || loading;

  const variantStyle = (() => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: palette.primary,
          textColor: palette.primaryText,
          rippleColor: 'rgba(255,255,255,0.2)',
        };
      case 'secondary':
        return {
          backgroundColor: palette.surfaceMuted,
          textColor: palette.text,
          rippleColor: 'rgba(0,0,0,0.08)',
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          textColor: palette.text,
          rippleColor: 'rgba(0,0,0,0.08)',
        };
      case 'danger':
        return {
          backgroundColor: palette.danger,
          textColor: '#FFFFFF',
          rippleColor: 'rgba(255,255,255,0.2)',
        };
    }
  })();

  const sizeStyle = size === 'lg' ? styles.lg : styles.md;

  return (
    <Pressable
      onPress={() => {
        if (isDisabled) return;
        if (hapticOnPress) haptics[hapticOnPress]();
        onPress?.();
      }}
      android_ripple={{ color: variantStyle.rippleColor, borderless: false }}
      style={({ pressed }) => [
        styles.base,
        sizeStyle,
        {
          backgroundColor: variantStyle.backgroundColor,
          opacity: isDisabled ? 0.45 : pressed ? 0.85 : 1,
          borderColor: variant === 'ghost' ? palette.border : 'transparent',
          borderWidth: variant === 'ghost' ? 1 : 0,
        },
        style,
      ]}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      <View style={styles.row}>
        {leading}
        {loading ? (
          <ActivityIndicator color={variantStyle.textColor} />
        ) : (
          <Text style={[styles.label, { color: variantStyle.textColor }]}>{label}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  md: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  lg: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    minHeight: 56,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
