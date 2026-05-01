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

  const bg =
    variant === 'primary' ? palette.accent
      : variant === 'secondary' ? palette.surface
      : 'transparent';

  const fg =
    variant === 'primary' ? '#FFFFFF'
      : variant === 'secondary' ? palette.text
      : palette.text;

  const border =
    variant === 'secondary' ? palette.border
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
        variant === 'primary' && Shadow.md,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: variant === 'primary' ? 0 : 1,
          opacity: disabled ? 0.45 : 1,
          shadowColor: variant === 'primary' ? palette.accent : '#000',
        },
        animatedStyle,
        style,
      ]}
    >
      {iconLeft ? <View style={styles.iconLeft}>{iconLeft}</View> : null}
      <ThemedText variant="body" rounded color={fg} style={styles.label}>
        {label}
      </ThemedText>
      {iconRight ? <View style={styles.iconRight}>{iconRight}</View> : null}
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
