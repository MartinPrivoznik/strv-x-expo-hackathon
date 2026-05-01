import * as Haptics from 'expo-haptics';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Shadow, Spacing, Type } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress?: (e: GestureResponderEvent) => void;
  variant?: Variant;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const Button = forwardRef<View, Props>(function Button(
  { label, onPress, variant = 'primary', disabled, haptic = true, style, iconLeft, iconRight },
  ref,
) {
  const palette = useThemePalette();
  const pressed = useSharedValue(0);

  // Disabled buttons swap to muted palette so they read as inactive at a glance.
  const bg = disabled
    ? palette.surfaceMuted
    : variant === 'primary' ? palette.accent
      : variant === 'secondary' ? palette.surface
      : 'transparent';

  const fg = disabled
    ? palette.textMuted
    : variant === 'primary' ? '#FFFFFF'
      : variant === 'secondary' ? palette.text
      : palette.text;

  const border = disabled
    ? palette.border
    : variant === 'secondary' ? palette.border
      : variant === 'ghost' ? palette.border
      : 'transparent';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.03 }],
    opacity: 1 - pressed.value * 0.08,
  }));

  return (
    <AnimatedPressable
      ref={ref as never}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90 });
      }}
      onPressOut={() => {
        pressed.value = withTiming(0, { duration: 160 });
      }}
      onPress={(e) => {
        if (disabled) return;
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      disabled={disabled}
      style={[
        styles.base,
        variant === 'primary' && !disabled && Shadow.md,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: disabled || variant !== 'primary' ? 1 : 0,
          opacity: disabled ? 0.7 : 1,
          shadowColor: !disabled && variant === 'primary' ? palette.accent : '#000',
        },
        animatedStyle,
        style,
      ]}
    >
      {/* Icons inherit a hardcoded color from callers (e.g. white) which fades into
          the muted disabled surface. Hiding them lets the label center cleanly. */}
      {iconLeft && !disabled ? <View style={styles.iconLeft}>{iconLeft}</View> : null}
      <ThemedText variant="body" rounded color={fg} style={styles.label}>
        {label}
      </ThemedText>
      {iconRight && !disabled ? <View style={styles.iconRight}>{iconRight}</View> : null}
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  label: { fontSize: Type.body, fontWeight: '600' },
  iconLeft: { marginRight: 2 },
  iconRight: { marginLeft: 2 },
});
