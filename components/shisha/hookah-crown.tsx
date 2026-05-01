import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';

import { Hms } from '@/components/shisha/hms';
import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import { useThemePalette } from '@/components/ui/screen';
import type { IngredientId } from '@/store/order-store';

type Props = {
  ingredients: IngredientId[]; // ordered, max 10 (10% each)
  scale?: number;
  /** show the HMS on top regardless of fill (defaults to "full") */
  showHms?: boolean;
  /** 0..1 heat for the HMS coal glow */
  heat?: number;
};

// Reference: black silicone phunnel bowl — chalice silhouette.
// Rim (slight bulge) → cup (wider top, curved walls) → waist (narrow stem) → flared base.
const RIM_W = 188;
const RIM_H = 8;
const CUP_W = 178;
const CUP_H = 76;
const WAIST_W = 50;
const WAIST_H = 64;

// Slices for the flared base — width grows downward to mimic a trapezoidal flare.
const BASE_SLICES: { w: number; h: number; br?: number }[] = [
  { w: 70, h: 4 },
  { w: 92, h: 4 },
  { w: 114, h: 4 },
  { w: 134, h: 6, br: 4 },
];

// Silicone is dark in real life. We use palette.text so it stays high-contrast in both schemes
// (dark in light mode → black silicone, light in dark mode → reads as white silicone).
export const HookahCrown = forwardRef<View, Props>(function HookahCrown(
  { ingredients, scale = 1, showHms, heat = 0 },
  ref,
) {
  const palette = useThemePalette();
  const isFull = ingredients.length >= 10;
  const renderHms = showHms ?? isFull;

  const s = (n: number) => n * scale;

  const exterior = palette.text;
  const interior = palette.surfaceMuted;

  return (
    <View
      ref={ref}
      style={[
        styles.root,
        {
          width: s(220),
          // total: HMS (when shown ~38) + rim 8 + cup 76 + waist 64 + base 18 ≈ 204
          minHeight: s(206),
        },
      ]}
    >
      {/* HMS chrome cap — sits on top of the rim when bowl is full */}
      {renderHms ? (
        <View style={styles.hmsWrap}>
          <Hms scale={scale} heat={heat} />
        </View>
      ) : null}

      {/* Rim ridge — slight bulge with rounded top */}
      <View
        style={{
          width: s(RIM_W),
          height: s(RIM_H),
          backgroundColor: exterior,
          borderTopLeftRadius: s(4),
          borderTopRightRadius: s(4),
        }}
      />

      {/* Cup body — wider top, narrowing downward via large bottom radius */}
      <View
        style={{
          width: s(CUP_W),
          height: s(CUP_H),
          backgroundColor: exterior,
          borderTopLeftRadius: s(6),
          borderTopRightRadius: s(6),
          borderBottomLeftRadius: s(46),
          borderBottomRightRadius: s(46),
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Inner well — slightly inset, holds the colored fill stack */}
        <View
          style={{
            position: 'absolute',
            top: s(4),
            left: s(14),
            right: s(14),
            bottom: s(2),
            backgroundColor: interior,
            borderTopLeftRadius: s(8),
            borderTopRightRadius: s(8),
            borderBottomLeftRadius: s(38),
            borderBottomRightRadius: s(38),
            overflow: 'hidden',
          }}
        >
          <Animated.View
            entering={FadeIn.duration(160)}
            style={styles.fillStack}
          >
            {ingredients.map((id, idx) => {
              const ing = INGREDIENT_BY_ID[id];
              return (
                <Animated.View
                  key={`${idx}-${id}`}
                  entering={FadeIn.duration(220).easing(Easing.out(Easing.quad))}
                  exiting={FadeOut.duration(120)}
                  layout={LinearTransition.springify().damping(20).stiffness(220)}
                  style={[styles.layer, { backgroundColor: ing.color, height: '10%' }]}
                />
              );
            })}
          </Animated.View>
        </View>

        {/* Subtle inner shadow at the rim — sells the "opening" depth */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: s(14),
            right: s(14),
            height: s(3),
            backgroundColor: '#000',
            opacity: 0.18,
          }}
        />
      </View>

      {/* Cup-to-waist transition — small curved shadow band */}
      <View
        style={{
          width: s(86),
          height: s(4),
          backgroundColor: exterior,
          borderBottomLeftRadius: s(8),
          borderBottomRightRadius: s(8),
          marginTop: -s(1),
        }}
      />

      {/* Waist (narrow stem) */}
      <View
        style={{
          width: s(WAIST_W),
          height: s(WAIST_H),
          backgroundColor: exterior,
        }}
      />

      {/* Base flare — stacked slices form a trapezoidal silhouette */}
      <View style={styles.baseGroup}>
        {BASE_SLICES.map((slice, i) => (
          <View
            key={i}
            style={{
              width: s(slice.w),
              height: s(slice.h),
              backgroundColor: exterior,
              borderBottomLeftRadius: slice.br ? s(slice.br) : 0,
              borderBottomRightRadius: slice.br ? s(slice.br) : 0,
            }}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hmsWrap: {
    marginBottom: 0,
  },
  fillStack: {
    flex: 1,
    flexDirection: 'column-reverse',
  },
  layer: {
    width: '100%',
  },
  baseGroup: {
    alignItems: 'center',
  },
});
