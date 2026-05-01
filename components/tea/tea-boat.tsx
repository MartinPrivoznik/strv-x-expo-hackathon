import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';

type Props = {
  /** Color of the dry tea leaves shown inside the dish. */
  leafColor: string;
  size?: number;
};

// Cha hé / tea boat: shallow oval dish used to present dry leaves before brewing.
// We render a small bamboo-tone scoop with irregular leaf shapes inside.
const DISH_BAMBOO = '#C5A47A';
const DISH_BAMBOO_DARK = '#8C6B45';
const DISH_BAMBOO_HIGHLIGHT = '#E0C394';

const LEAVES = [
  { x: 0.16, y: 0.22, w: 0.18, h: 0.12, r: 14 },
  { x: 0.40, y: 0.14, w: 0.22, h: 0.13, r: -22 },
  { x: 0.66, y: 0.30, w: 0.18, h: 0.12, r: 8 },
  { x: 0.26, y: 0.54, w: 0.16, h: 0.11, r: 30 },
  { x: 0.50, y: 0.60, w: 0.20, h: 0.13, r: -14 },
  { x: 0.74, y: 0.58, w: 0.14, h: 0.10, r: 22 },
  { x: 0.10, y: 0.58, w: 0.13, h: 0.10, r: -34 },
];

export function TeaBoat({ leafColor, size = 80 }: Props) {
  const w = size;
  const h = size * 0.55;

  return (
    <Animated.View
      entering={FadeIn.duration(360)}
      exiting={FadeOut.duration(160)}
      style={[styles.wrap, { width: w, height: h }]}
    >
      {/* Dish — wide oval with raised rim */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: h,
          backgroundColor: DISH_BAMBOO,
          borderRadius: h / 2,
          borderColor: DISH_BAMBOO_DARK,
          borderWidth: 1,
          overflow: 'hidden',
        }}
      >
        {/* Rim highlight — light catches the top edge */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 1,
            left: '12%',
            width: '76%',
            height: 1.5,
            backgroundColor: DISH_BAMBOO_HIGHLIGHT,
            opacity: 0.7,
            borderRadius: 1,
          }}
        />
        {/* Inner shadow — gives a slight scoop / dish depth */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '36%',
            backgroundColor: 'rgba(0,0,0,0.10)',
            borderTopLeftRadius: h / 2,
            borderTopRightRadius: h / 2,
          }}
        />

        {/* Dry leaves */}
        {LEAVES.map((l, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: l.x * w,
              top: l.y * h,
              width: l.w * w,
              height: l.h * h,
              backgroundColor: leafColor,
              borderRadius: Radius.pill,
              transform: [{ rotate: `${l.r}deg` }],
              opacity: 0.95,
            }}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
