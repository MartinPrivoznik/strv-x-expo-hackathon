import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ToastProps = {
  visible: boolean;
  message: string;
  variant?: 'error' | 'info' | 'success';
  onDismiss?: () => void;
  durationMs?: number;
};

export function Toast({
  visible,
  message,
  variant = 'error',
  onDismiss,
  durationMs = 3500,
}: ToastProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-80);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(insets.top + 12, {
        duration: 240,
        easing: Easing.out(Easing.cubic),
      });
      opacity.value = withTiming(1, { duration: 200 });
      if (onDismiss && durationMs > 0) {
        const t = setTimeout(onDismiss, durationMs);
        return () => clearTimeout(t);
      }
    } else {
      translateY.value = withTiming(-80, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible, insets.top, durationMs, onDismiss, translateY, opacity]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const bg =
    variant === 'success'
      ? palette.success
      : variant === 'info'
        ? palette.surface
        : palette.danger;

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.wrapper, animated]}
    >
      <Pressable
        onPress={onDismiss}
        style={[
          styles.box,
          {
            backgroundColor: bg,
            borderColor: palette.border,
          },
        ]}
      >
        <Text style={[styles.text, { color: variant === 'info' ? palette.text : '#FFFFFF' }]}>
          {message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    top: 0,
    zIndex: 100,
  },
  box: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: '600',
  },
});
