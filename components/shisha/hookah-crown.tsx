import { forwardRef, Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { Hms } from '@/components/shisha/hms';
import { IngredientShape } from '@/components/shisha/ingredient-shape';
import type { IngredientId } from '@/store/order-store';

type Props = {
  ingredients: IngredientId[]; // ordered, max 10 (10% each)
  scale?: number;
  /** show the HMS on top regardless of fill (defaults to "full") */
  showHms?: boolean;
  /** 0..1 heat for the HMS coal glow */
  heat?: number;
};

// Reference: warm terracotta clay phunnel — chunky lipped cup, ridged stem, flared base.
// Drawn entirely with SVG paths so the silhouette can have organic curves rather than
// a pixel-stair look. Cavity uses a separate dark ellipse layered over the clay body
// so the fruit pile reads as "inside the bowl" without needing perspective tricks.
const VBW = 220;
const VBH = 218;

const CLAY_FACE = '#9D6649';
const CLAY_LIGHT = '#BD8B65';
const CLAY_DARK = '#6F4530';
const CLAY_DEEP = '#4A2C1C';
const CLAY_RIM = '#A86C4A';
const CAVITY_DARK = '#1F1611';

// Single continuous silhouette path — cup → shoulder → stem (with bulge) → base flare.
const BOWL_SILHOUETTE = [
  'M 28 18',
  'H 192',
  'Q 200 18, 200 30',
  'C 200 60, 195 100, 155 110',
  'Q 155 118, 140 118',
  'Q 152 140, 152 160',
  'Q 152 188, 140 198',
  'L 188 218',
  'H 32',
  'L 80 198',
  'Q 68 188, 68 160',
  'Q 68 140, 80 118',
  'Q 65 118, 65 110',
  'C 25 100, 20 60, 20 30',
  'Q 20 18, 28 18',
  'Z',
].join(' ');

// Right half of silhouette — overlaid darker for the low-poly shadow side
const SHADOW_HALF = [
  'M 110 18',
  'H 192',
  'Q 200 18, 200 30',
  'C 200 60, 195 100, 155 110',
  'Q 155 118, 140 118',
  'Q 152 140, 152 160',
  'Q 152 188, 140 198',
  'L 188 218',
  'H 110',
  'Z',
].join(' ');

// Stem ridge Y positions — drawn as horizontal arcs to suggest pottery turning marks.
const RIDGE_Y = [124, 138, 152, 166, 180, 194];

// Cavity (dark interior) where the fruit pile lives. ry bumped from 20 → 23 so
// the bigger fruit chunks fit comfortably without overflowing the rim.
const CAVITY = { cx: 110, cy: 42, rx: 86, ry: 23 };

// Fruit chunk positions in viewBox space, ordered bottom-up. Sizes bumped ~25%
// so each fruit's silhouette is actually readable as fruit. Rotation kept tight
// (±4°) so leaves/stems stay roughly upright.
type Pebble = { x: number; y: number; size: number; rot: number };
const PEBBLES: Pebble[] = [
  // back row — drawn first, hides behind the pile
  { x: 50,  y: 52, size: 25, rot: -3 },
  { x: 80,  y: 51, size: 27, rot: 2 },
  { x: 110, y: 52, size: 26, rot: -1 },
  { x: 140, y: 51, size: 24, rot: 4 },
  // middle row — biggest, staggered between back columns
  { x: 64,  y: 42, size: 26, rot: -2 },
  { x: 96,  y: 41, size: 28, rot: 3 },
  { x: 126, y: 42, size: 25, rot: -3 },
  // front row — slightly smaller, sits on top of the pile
  { x: 80,  y: 32, size: 23, rot: 2 },
  { x: 110, y: 31, size: 24, rot: -2 },
  { x: 138, y: 32, size: 22, rot: 3 },
];

// Where the bowl opening sits vertically — exposed so build-step can aim particles.
export const HOOKAH_CROWN_OPENING_RATIO = CAVITY.cy / VBH;

export const HookahCrown = forwardRef<View, Props>(function HookahCrown(
  { ingredients, scale = 1, showHms, heat = 0 },
  ref,
) {
  const isFull = ingredients.length >= 10;
  const renderHms = showHms ?? isFull;

  const w = VBW * scale;
  const h = VBH * scale;

  return (
    <View ref={ref} style={[styles.root, { width: w, minHeight: h }]}>
      {renderHms ? (
        <View style={[styles.hmsWrap, { marginBottom: -10 * scale }]}>
          <Hms scale={scale} heat={heat} />
        </View>
      ) : null}

      <View style={{ width: w, height: h }}>
        <Svg width={w} height={h} viewBox={`0 0 ${VBW} ${VBH}`}>
          <Defs>
            <LinearGradient id="cupGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={CLAY_RIM} />
              <Stop offset="0.4" stopColor={CLAY_FACE} />
              <Stop offset="1" stopColor={CLAY_DARK} />
            </LinearGradient>
            <LinearGradient id="stemGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={CLAY_LIGHT} />
              <Stop offset="0.5" stopColor={CLAY_FACE} />
              <Stop offset="1" stopColor={CLAY_DARK} />
            </LinearGradient>
          </Defs>

          {/* Main clay silhouette — gradient fill gives a vertical sense of light fall-off */}
          <Path d={BOWL_SILHOUETTE} fill="url(#cupGrad)" />
          {/* Right-side shadow facet — adds depth on the unlit side */}
          <Path d={SHADOW_HALF} fill={CLAY_DARK} opacity={0.32} />

          {/* Stem ridges — paired shadow + highlight curves to fake turned-pottery marks */}
          {RIDGE_Y.map((y) => (
            <Fragment key={`ridge-${y}`}>
              <Path
                d={`M 75 ${y} Q 110 ${y + 1.5}, 145 ${y}`}
                stroke={CLAY_DEEP}
                strokeWidth={1.5}
                fill="none"
                opacity={0.55}
              />
              <Path
                d={`M 75 ${y - 2} Q 110 ${y - 0.5}, 145 ${y - 2}`}
                stroke={CLAY_LIGHT}
                strokeWidth={0.8}
                fill="none"
                opacity={0.5}
              />
            </Fragment>
          ))}

          {/* Base highlight — thin lit edge along the foot */}
          <Path
            d="M 38 215 Q 110 209, 182 215"
            stroke={CLAY_LIGHT}
            strokeWidth={1.2}
            fill="none"
            opacity={0.5}
          />

          {/* Cavity (the dark interior) */}
          <Ellipse cx={CAVITY.cx} cy={CAVITY.cy} rx={CAVITY.rx} ry={CAVITY.ry} fill={CAVITY_DARK} />
          {/* Lit far rim of the cavity */}
          <Ellipse cx={CAVITY.cx} cy={CAVITY.cy - CAVITY.ry + 2} rx={CAVITY.rx - 4} ry={2} fill="rgba(255,255,255,0.10)" />
          {/* Front rim shadow — sells the chunky lip depth */}
          <Ellipse cx={CAVITY.cx} cy={CAVITY.cy + CAVITY.ry - 2} rx={CAVITY.rx - 4} ry={2} fill="rgba(0,0,0,0.55)" />
        </Svg>

        {/* Fruit chunks sit on top of the SVG so each can animate in independently */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {ingredients.map((id, idx) => {
            const p = PEBBLES[idx];
            if (!p) return null;
            const size = p.size * scale;
            return (
              <Animated.View
                key={`${idx}-${id}`}
                entering={FadeInDown.springify().damping(13).stiffness(220).duration(280)}
                style={{
                  position: 'absolute',
                  left: (p.x - p.size / 2) * scale,
                  top: (p.y - p.size / 2) * scale,
                  width: size,
                  height: size,
                  transform: [{ rotate: `${p.rot}deg` }],
                }}
              >
                <IngredientShape id={id} size={size} />
              </Animated.View>
            );
          })}
        </View>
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
