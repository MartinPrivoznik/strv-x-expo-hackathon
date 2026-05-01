import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { Hms } from '@/components/shisha/hms';
import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import type { IngredientId } from '@/store/order-store';

type Props = {
  ingredients: IngredientId[]; // ordered, max 10 (10% each)
  scale?: number;
  /** show the HMS on top regardless of fill (defaults to "full") */
  showHms?: boolean;
  /** 0..1 heat for the HMS coal glow */
  heat?: number;
};

// Profile-style shisha bowl — half-ellipse cup with a stem and a Japona-style
// rope wrap. Adapted from the shared SVG fragment.
const VBW = 100;
const VBH = 140;

// Colors
const CLAY = '#A85A2A';
const CLAY_DEEP = '#6B3410';
// Cavity interior: a lighter shade of the body so the cup reads as terracotta
// throughout, with the inside slightly catching more light.
const INTERIOR = '#C0764A';
const CORD = '#1E5FB8';
const CORD_DARK = '#113465';

// Cavity (the inside of the cup) — a flattened half-ellipse from the rim
// down. Used as a clip path for the ingredient layers.
const CAVITY_PATH = 'M 18 10 L 82 10 C 82 28 68 46 50 46 C 32 46 18 28 18 10 Z';

// Outer cup silhouette with the cavity cut out (even-odd fill rule).
const BOWL_BODY =
  'M 10 10 L 90 10 C 90 32 72 52 50 52 C 28 52 10 32 10 10 Z ' +
  'M 18 10 L 82 10 C 82 28 68 46 50 46 C 32 46 18 28 18 10 Z';

// Cavity vertical bounds — used to position ingredient layers.
const CAVITY_TOP = 10;
const CAVITY_BOTTOM = 46;
const CAVITY_HEIGHT = CAVITY_BOTTOM - CAVITY_TOP; // 36
const LAYER_H = CAVITY_HEIGHT / 10; // 3.6 per 10% slot

// Where the bowl opening sits vertically — exposed so build-step can aim
// thrown particles at the right spot. Adjusted for the reserved HMS space
// at the top of the component (see HMS_VISIBLE_ABOVE_BOWL below).
const HMS_VISIBLE_ABOVE_BOWL_PX = 11; // visible HMS height above the cup rim, in px-per-scale-unit
export const HOOKAH_CROWN_OPENING_RATIO = 28 / VBH;

export const HookahCrown = forwardRef<View, Props>(function HookahCrown(
  { ingredients, scale = 1, showHms, heat = 0 },
  ref,
) {
  const isFull = ingredients.length >= 10;
  const renderHms = showHms ?? isFull;

  // Render dimensions chosen so the displayed width matches the prior bowl's
  // width at the same `scale` (220 units), so callers don't need to adjust.
  const renderWidth = 220 * scale;
  const renderHeight = renderWidth * (VBH / VBW);
  // Always reserve space for the HMS so the bowl's vertical position stays
  // constant whether or not the HMS is rendered — prevents layout shift
  // when the bowl fills up.
  const reservedHmsSpace = HMS_VISIBLE_ABOVE_BOWL_PX * scale;

  return (
    <View
      ref={ref}
      style={[
        styles.root,
        { width: renderWidth, height: renderHeight + reservedHmsSpace },
      ]}
    >
      {renderHms ? (
        // HMS sits on the cup rim — its margin pulls the SVG up so the HMS
        // base overlaps the rim. The reserved space above means the bowl
        // never moves regardless of HMS visibility.
        <View style={[styles.hmsWrap, { marginBottom: -25 * scale }]}>
          <Hms scale={scale} heat={heat} />
        </View>
      ) : (
        <View style={{ height: reservedHmsSpace }} />
      )}

      <View style={{ width: renderWidth, height: renderHeight }}>
        <Svg width={renderWidth} height={renderHeight} viewBox={`0 0 ${VBW} ${VBH}`}>
          <Defs>
            <ClipPath id="cavity">
              <Path d={CAVITY_PATH} />
            </ClipPath>
          </Defs>

          {/* Stem behind the cup */}
          <Rect x={32} y={46} width={36} height={74} fill={CLAY} />

          {/* Cavity background — visible behind the layer stack */}
          <G clipPath="url(#cavity)">
            <Rect x={0} y={0} width={VBW} height={VBH} fill={INTERIOR} />

            {/* Ingredient layers — each 10% slot stacks from the bottom up.
                One small overlap (LAYER_H + 0.4) per stripe avoids hairline
                gaps where adjacent rects meet at sub-pixel boundaries. */}
            {ingredients.map((id, i) => {
              const ing = INGREDIENT_BY_ID[id];
              if (!ing) return null;
              return (
                <Rect
                  key={`${i}-${id}`}
                  x={0}
                  y={CAVITY_BOTTOM - (i + 1) * LAYER_H}
                  width={VBW}
                  height={LAYER_H + 0.4}
                  fill={ing.color}
                />
              );
            })}
          </G>

          {/* Cup body with the cavity cut out */}
          <Path d={BOWL_BODY} fill={CLAY} fillRule="evenodd" />

          {/* Cord wrap */}
          <Rect x={29} y={66} width={42} height={22} rx={1.5} fill={CORD} />
          <G fill={CORD_DARK} opacity={0.55}>
            <Rect x={29} y={69} width={42} height={0.8} />
            <Rect x={29} y={73} width={42} height={0.8} />
            <Rect x={29} y={77} width={42} height={0.8} />
            <Rect x={29} y={81} width={42} height={0.8} />
            <Rect x={29} y={85} width={42} height={0.8} />
          </G>
          <Path d="M 71 80 L 75 84 L 73 88 L 71 86 Z" fill={CORD} />

          {/* Hexagonal Japona stamp on the base */}
          <Path
            d="M 50 98 L 57 102 L 57 110 L 50 114 L 43 110 L 43 102 Z"
            fill="none"
            stroke={CLAY_DEEP}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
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
    zIndex: 2,
  },
});
