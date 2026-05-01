import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { Radius } from '@/constants/theme';

type Props = {
  color: string;
  size?: number;
};

const SHAPES = [
  { x: 0.2, y: 0.4, w: 0.18, h: 0.05, r: 12, delay: 0 },
  { x: 0.45, y: 0.3, w: 0.22, h: 0.05, r: -22, delay: 60 },
  { x: 0.65, y: 0.5, w: 0.16, h: 0.045, r: 8, delay: 130 },
  { x: 0.32, y: 0.6, w: 0.14, h: 0.04, r: 30, delay: 200 },
  { x: 0.55, y: 0.62, w: 0.18, h: 0.05, r: -10, delay: 280 },
  { x: 0.7, y: 0.32, w: 0.12, h: 0.04, r: 20, delay: 360 },
  { x: 0.25, y: 0.55, w: 0.12, h: 0.04, r: -34, delay: 440 },
];

export function TeaLeaves({ color, size = 120 }: Props) {
  const palette = useThemePalette();
  return (
    <View style={[styles.wrap, { width: size, height: size * 0.7 }]}>
      <View
        style={[
          styles.dish,
          {
            width: size,
            height: size * 0.7,
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      />
      {SHAPES.map((s, i) => (
        <Animated.View
          key={i}
          entering={FadeIn.delay(s.delay).duration(320)}
          style={[
            styles.leaf,
            {
              left: s.x * size,
              top: s.y * size * 0.7,
              width: s.w * size,
              height: s.h * size,
              transform: [{ rotate: `${s.r}deg` }],
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  dish: {
    position: 'absolute',
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    top: 0, left: 0,
  },
  leaf: {
    position: 'absolute',
    borderRadius: Radius.pill,
  },
});
