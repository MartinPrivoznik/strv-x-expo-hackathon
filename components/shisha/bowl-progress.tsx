import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const SIZE = 220;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type BowlProgressProps = {
  total: number;
};

export function BowlProgress({ total }: BowlProgressProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const progress = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    const target = Math.min(1, Math.max(0, total / 100));
    progress.value = withTiming(target, {
      duration: 380,
      easing: Easing.out(Easing.cubic),
    });
    if (total >= 100) {
      pulse.value = withSequence(
        withSpring(1.06, { damping: 10, stiffness: 220 }),
        withSpring(1, { damping: 14, stiffness: 220 }),
      );
    }
  }, [total, progress, pulse]);

  const dashOffset = useDerivedValue(() => CIRC - progress.value * CIRC);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: dashOffset.value,
  }));

  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.svgWrap, wrapStyle]}>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={palette.surfaceMuted}
            strokeWidth={STROKE}
            fill="transparent"
          />
          <AnimatedCircle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={palette.primary}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${CIRC} ${CIRC}`}
            animatedProps={animatedProps}
            fill="transparent"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>
        <View style={styles.center}>
          <ThemedText style={styles.value}>{total}%</ThemedText>
          <ThemedText style={[styles.label, { color: palette.textMuted }]}>full</ThemedText>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center' },
  svgWrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: Fonts.serif,
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '600',
    textAlign: 'center',
    includeFontPadding: false,
  },
  label: {
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 2,
  },
});
