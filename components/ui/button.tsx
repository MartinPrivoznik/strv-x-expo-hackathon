import * as Haptics from 'expo-haptics';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Radius, Spacing, Type } from '@/constants/theme';
import { ThemedText } from '@/components/ui/text';
import { useThemePalette } from '@/components/ui/screen';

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
    : variant === 'primary' ? palette.primary
      : variant === 'secondary' ? palette.surface
      : 'transparent';

  const fg = disabled
    ? palette.textMuted
    : variant === 'primary' ? palette.background
      : variant === 'secondary' ? palette.text
      : palette.text;

  const border = disabled
    ? palette.border
    : variant === 'secondary' ? palette.border
      : variant === 'ghost' ? palette.border
      : 'transparent';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.04 }],
    opacity: 1 - pressed.value * 0.1,
  }));

  return (
    <AnimatedPressable
      ref={ref as never}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90 });
      }}
      onPressOut={() => {
        pressed.value = withTiming(0, { duration: 140 });
      }}
      onPress={(e) => {
        if (disabled) return;
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      disabled={disabled}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: disabled || variant !== 'primary' ? 1 : 0,
          opacity: disabled ? 0.7 : 1,
        },
        animatedStyle,
        style,
      ]}
    >
      {/* Icons inherit a hardcoded foreground color from callers (usually the
          active palette.background) which would visually fade into the muted
          disabled surface. Hiding them lets the label center cleanly. */}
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
