import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type SmokeProps = {
  strength: number; // 1..10
};

const PLUME_COUNT = 6;

export function Smoke({ strength }: SmokeProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  // 0..1 normalised strength
  const normalised = useDerivedValue(() => Math.min(1, Math.max(0, (strength - 1) / 9)));

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: PLUME_COUNT }).map((_, i) => (
        <Plume
          key={i}
          index={i}
          intensity={normalised}
          color={scheme === 'dark' ? '#ffffff' : palette.text}
        />
      ))}
    </View>
  );
}

function Plume({
  index,
  intensity,
  color,
}: {
  index: number;
  intensity: SharedValue<number>;
  color: string;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 4200 + index * 230, easing: Easing.linear }),
      -1,
      false,
    );
  }, [t, index]);

  const animated = useAnimatedStyle(() => {
    const seed = (index * 73) % 100;
    const xOffset = ((seed - 50) / 50) * 60; // -60..60
    return {
      transform: [
        { translateY: interpolate(t.value, [0, 1], [40, -260]) },
        { translateX: xOffset * t.value },
        {
          scale: interpolate(
            t.value,
            [0, 0.5, 1],
            [
              0.6 + intensity.value * 0.4,
              0.9 + intensity.value * 0.7,
              1.1 + intensity.value * 1.0,
            ],
          ),
        },
      ],
      opacity: interpolate(
        t.value,
        [0, 0.2, 0.7, 1],
        [0, 0.18 + intensity.value * 0.4, 0.06 + intensity.value * 0.2, 0],
      ),
    };
  });

  const left = `${10 + ((index * 17) % 80)}%` as const;

  return (
    <Animated.View
      style={[
        styles.plume,
        {
          backgroundColor: color,
          left,
        },
        animated,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    height: 320,
    width: '100%',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  plume: {
    position: 'absolute',
    bottom: 0,
    width: 110,
    height: 110,
    borderRadius: 55,
  },
});
