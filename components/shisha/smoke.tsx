import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';

type Props = {
  intensity: number; // 1..10
  size?: number;
};

const PUFFS = 7;

export function Smoke({ intensity, size = 220 }: Props) {
  const palette = useThemePalette();
  const ratio = (intensity - 1) / 9; // 0..1

  return (
    <View style={[styles.wrap, { width: size, height: size * 1.1 }]}>
      {Array.from({ length: PUFFS }).map((_, i) => (
        <Puff key={i} index={i} ratio={ratio} size={size} color={palette.text} />
      ))}
    </View>
  );
}

function Puff({ index, ratio, size, color }: { index: number; ratio: number; size: number; color: string }) {
  const t = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(t);
    const duration = 2400 - ratio * 800; // faster at high intensity
    t.value = 0;
    t.value = withDelay(
      index * (200 - ratio * 80),
      withRepeat(
        withTiming(1, { duration, easing: Easing.out(Easing.cubic) }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(t);
  }, [ratio, index, t]);

  const offsetX = (Math.sin(index * 1.7) * 0.4) * size * 0.25;
  const baseSize = size * (0.18 + Math.random() * 0.12);

  const style = useAnimatedStyle(() => {
    const drift = Math.sin(t.value * Math.PI * 2 + index) * size * 0.06;
    return {
      opacity: ratio === 0 ? 0 : (1 - t.value) * (0.15 + ratio * 0.55),
      transform: [
        { translateX: offsetX + drift },
        { translateY: -t.value * size * (0.7 + ratio * 0.4) },
        { scale: 0.6 + t.value * (1.2 + ratio * 1.2) },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.puff,
        {
          width: baseSize,
          height: baseSize,
          borderRadius: baseSize,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  puff: {
    position: 'absolute',
    bottom: 8,
    opacity: 0.2,
  },
});
