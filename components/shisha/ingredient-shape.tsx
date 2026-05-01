import { ReactElement, useId } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import type { IngredientId } from '@/store/order-store';

// Each ingredient gets its OWN distinctive silhouette — apple as a slice, mango
// as an asymmetric teardrop, strawberry as a heart, grape as a triangular cluster,
// etc. Inspired by /example, but with per-fruit paths instead of a generic
// "circle" fallback so the bowl reads as fruit, not balls.
const SEED_DARK = '#2A1A12';
const SEED_LIGHT = '#F0DC8E';
const STEM = '#5A3A24';
const RIND_GREEN = '#5C8C5F';
const RIND_GREEN_DARK = '#3F6B43';
const RIND_LIGHT = '#F4E4C4';

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 0xff;
  const g = (n >> 8) & 0xff;
  const b = n & 0xff;
  const adj = (c: number) =>
    amount >= 0 ? Math.round(c + (255 - c) * amount) : Math.round(c * (1 + amount));
  const toHex = (c: number) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0');
  return `#${toHex(adj(r))}${toHex(adj(g))}${toHex(adj(b))}`;
}

type Props = {
  id: IngredientId;
  size: number;
};

export function IngredientShape({ id, size }: Props) {
  const { color } = INGREDIENT_BY_ID[id];
  // useId outputs ":r0:" — colons are invalid in SVG xml ids
  const uid = useId().replace(/:/g, '_');
  const light = shade(color, 0.45);
  const dark = shade(color, -0.4);

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {render(id, color, light, dark, uid)}
    </Svg>
  );
}

function render(
  id: IngredientId,
  base: string,
  light: string,
  dark: string,
  uid: string,
): ReactElement {
  const grad = `${uid}-grad`;
  switch (id) {
    case 'apple':
      // Apple slice — flat top with darker rind band, rounded bottom
      return (
        <G>
          <Defs>
            <LinearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </LinearGradient>
          </Defs>
          <Path d="M 2 9 H 30 V 18 Q 30 26 16 26 Q 2 26 2 18 Z" fill={`url(#${grad})`} />
          {/* Outer rind */}
          <Rect x={2} y={9} width={28} height={2.5} fill={dark} />
          {/* Tiny brown seed in the center */}
          <Ellipse cx={16} cy={18} rx={0.8} ry={1.4} fill={STEM} opacity={0.6} />
          {/* Cut surface curl */}
          <Path d="M 4 22 Q 16 27 28 22" stroke="rgba(0,0,0,0.18)" strokeWidth={1} fill="none" />
        </G>
      );

    case 'lemon':
      // Lemon — rugby-ball oval with pointed tips, light pith band on top
      return (
        <G>
          <Defs>
            <LinearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </LinearGradient>
          </Defs>
          <Path
            d="M 5 16 Q 5 7 16 6 Q 27 6 27 16 Q 27 26 16 26 Q 5 26 5 16 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1.2}
          />
          {/* Pointed tips */}
          <Path d="M 5 16 L 1.5 14 L 1.5 18 Z" fill={base} />
          <Path d="M 27 16 L 30.5 14 L 30.5 18 Z" fill={base} />
          <Ellipse cx={11} cy={11} rx={3} ry={2} fill="rgba(255,255,255,0.42)" />
        </G>
      );

    case 'mango':
      // Asymmetric teardrop — fat on top-right, narrow toward bottom-left
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.35" cy="0.3" rx="0.7" ry="0.7">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Path
            d="M 6 19 C 6 9 13 4 20 5 C 27 7 28 14 27 20 C 26 26 18 28 12 26 C 8 24 6 22 6 19 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1.2}
          />
          <Ellipse cx={13} cy={11} rx={3.5} ry={2.4} fill="rgba(255,255,255,0.42)" />
        </G>
      );

    case 'peach':
      // Round with vertical groove + small leaf at top
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.32" cy="0.3" rx="0.75" ry="0.75">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Circle cx={16} cy={17} r={11} fill={`url(#${grad})`} stroke={dark} strokeWidth={1.2} />
          {/* Vertical groove */}
          <Path d="M 16 7 Q 13 17 16 27" stroke={dark} strokeWidth={1.4} fill="none" opacity={0.4} />
          <Ellipse cx={12} cy={13} rx={3.5} ry={2.5} fill="rgba(255,255,255,0.42)" />
          {/* Small leaf */}
          <G transform="rotate(35 20 6)">
            <Ellipse cx={20} cy={6} rx={3} ry={1.3} fill={RIND_GREEN} />
          </G>
        </G>
      );

    case 'strawberry':
      // Heart/teardrop with seeds + zigzag green calyx
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.35" cy="0.4" rx="0.7" ry="0.7">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Path
            d="M 16 28 C 5 25 3 14 8 9 C 11 7 14 9 16 12 C 18 9 21 7 24 9 C 29 14 27 25 16 28 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1}
          />
          <Ellipse cx={11} cy={15} rx={2.4} ry={1.8} fill="rgba(255,255,255,0.4)" />
          {/* Seeds */}
          <Ellipse cx={11} cy={18} rx={0.7} ry={1.2} fill={SEED_LIGHT} />
          <Ellipse cx={16} cy={18} rx={0.7} ry={1.2} fill={SEED_LIGHT} />
          <Ellipse cx={21} cy={18} rx={0.7} ry={1.2} fill={SEED_LIGHT} />
          <Ellipse cx={13} cy={22} rx={0.7} ry={1.2} fill={SEED_LIGHT} />
          <Ellipse cx={19} cy={22} rx={0.7} ry={1.2} fill={SEED_LIGHT} />
          {/* Zigzag green calyx */}
          <Path
            d="M 8 9 L 12 4 L 14 7 L 16 4 L 18 7 L 20 4 L 24 9 L 21 10 L 18 6 L 16 9 L 14 6 L 11 10 Z"
            fill={RIND_GREEN}
          />
        </G>
      );

    case 'watermelon':
      // Triangular wedge — pink flesh, light pith stripe, green rind, seeds
      return (
        <G>
          <Defs>
            <LinearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </LinearGradient>
          </Defs>
          {/* Pink flesh wedge with curved bottom */}
          <Path d="M 4 24 Q 16 28 28 24 L 16 5 Z" fill={`url(#${grad})`} />
          {/* Light pith stripe */}
          <Path d="M 5 23 Q 16 26 27 23 L 27 22 Q 16 25 5 22 Z" fill={RIND_LIGHT} />
          {/* Green rind */}
          <Path
            d="M 4 24 Q 16 28 28 24 L 28 26 Q 16 30 4 26 Z"
            fill={RIND_GREEN}
            stroke={RIND_GREEN_DARK}
            strokeWidth={0.8}
          />
          {/* Seeds */}
          <Ellipse cx={12} cy={19} rx={0.7} ry={1.2} fill={SEED_DARK} />
          <Ellipse cx={16} cy={20} rx={0.7} ry={1.2} fill={SEED_DARK} />
          <Ellipse cx={20} cy={19} rx={0.7} ry={1.2} fill={SEED_DARK} />
          <Ellipse cx={14} cy={15} rx={0.6} ry={1} fill={SEED_DARK} />
          <Ellipse cx={18} cy={15} rx={0.6} ry={1} fill={SEED_DARK} />
        </G>
      );

    case 'grape':
      // Triangular cluster of 6 grapes — looks like a bunch, not 3 random circles
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.35" cy="0.3" rx="0.7" ry="0.7">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          {/* Tiny vine leaf + stem */}
          <Path d="M 14 5 Q 16 2 18 5 Q 17 7 14 5 Z" fill={RIND_GREEN} />
          <Path d="M 16 5 L 16 8" stroke={STEM} strokeWidth={1.2} strokeLinecap="round" />
          {/* Top row: 3 grapes */}
          <Circle cx={9} cy={12} r={4} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          <Circle cx={16} cy={11} r={4.5} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          <Circle cx={23} cy={12} r={4} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          {/* Mid row: 2 grapes between top columns */}
          <Circle cx={12} cy={19} r={4.2} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          <Circle cx={20} cy={19} r={4.2} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          {/* Bottom: 1 grape (the point of the cluster) */}
          <Circle cx={16} cy={25} r={3.8} fill={`url(#${grad})`} stroke={dark} strokeWidth={0.8} />
          {/* Highlights */}
          <Circle cx={8} cy={10.5} r={1.2} fill="rgba(255,255,255,0.45)" />
          <Circle cx={15} cy={9} r={1.2} fill="rgba(255,255,255,0.45)" />
        </G>
      );

    case 'blueberry':
      // Round with characteristic 5-point star calyx pucker on top
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.32" cy="0.3" rx="0.75" ry="0.75">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Circle cx={16} cy={17} r={10.5} fill={`url(#${grad})`} stroke={dark} strokeWidth={1.2} />
          <Ellipse cx={12} cy={13} rx={3} ry={2.2} fill="rgba(255,255,255,0.4)" />
          {/* Calyx star pucker */}
          <Circle cx={16} cy={9.5} r={2.6} fill={base} />
          <Path d="M 14 9.5 L 18 9.5" stroke={dark} strokeWidth={0.8} strokeLinecap="round" />
          <Path d="M 16 7.5 L 16 11.5" stroke={dark} strokeWidth={0.8} strokeLinecap="round" />
          <Path d="M 14.5 8 L 17.5 11" stroke={dark} strokeWidth={0.6} strokeLinecap="round" opacity={0.7} />
          <Path d="M 17.5 8 L 14.5 11" stroke={dark} strokeWidth={0.6} strokeLinecap="round" opacity={0.7} />
        </G>
      );

    case 'mint':
      // Rounded paddle leaf — wide and short
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.3" cy="0.4" rx="0.75" ry="0.75">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Path
            d="M 16 5 Q 27 7 27 16 Q 27 27 16 27 Q 5 27 5 16 Q 5 7 16 5 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1}
          />
          <Path d="M 16 6 L 16 26" stroke={dark} strokeWidth={0.9} opacity={0.5} />
          <Path
            d="M 16 12 L 11 16 M 16 12 L 21 16 M 16 18 L 11 22 M 16 18 L 21 22"
            stroke={dark}
            strokeWidth={0.6}
            opacity={0.4}
          />
        </G>
      );

    case 'basil':
      // Egg-shape leaf — pointed tip, rounded base
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.3" cy="0.5" rx="0.75" ry="0.75">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Path
            d="M 16 4 Q 25 9 25 17 Q 24 27 16 27 Q 8 27 7 17 Q 7 9 16 4 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1}
          />
          <Path d="M 16 5 L 16 26" stroke={dark} strokeWidth={0.9} opacity={0.5} />
          <Path
            d="M 16 11 L 11 14 M 16 11 L 21 14 M 16 17 L 11 20 M 16 17 L 21 20"
            stroke={dark}
            strokeWidth={0.6}
            opacity={0.4}
          />
        </G>
      );

    case 'eucalyptus':
      // Long narrow elliptical leaf
      return (
        <G>
          <Defs>
            <RadialGradient id={grad} cx="0.3" cy="0.5" rx="0.75" ry="0.75">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </RadialGradient>
          </Defs>
          <Path
            d="M 16 3 Q 22 8 22 16 Q 22 27 16 28 Q 10 27 10 16 Q 10 8 16 3 Z"
            fill={`url(#${grad})`}
            stroke={dark}
            strokeWidth={1}
          />
          <Path d="M 16 4 L 16 27" stroke={dark} strokeWidth={0.9} opacity={0.5} />
          <Path
            d="M 16 10 L 12 13 M 16 10 L 20 13 M 16 16 L 12 19 M 16 16 L 20 19 M 16 22 L 13 24 M 16 22 L 19 24"
            stroke={dark}
            strokeWidth={0.5}
            opacity={0.4}
          />
        </G>
      );

    case 'ice':
      // Faceted ice cube
      return (
        <G>
          <Defs>
            <LinearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={light} />
              <Stop offset="1" stopColor={base} />
            </LinearGradient>
          </Defs>
          <Rect
            x={5}
            y={5}
            width={22}
            height={22}
            rx={4}
            fill={`url(#${grad})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth={1.2}
          />
          <Rect x={7} y={7} width={7} height={7} rx={2} fill="rgba(255,255,255,0.5)" />
          <Rect x={18} y={18} width={7} height={7} rx={2} fill="rgba(0,0,0,0.18)" />
          <Path d="M 7 16 L 25 16" stroke="rgba(255,255,255,0.3)" strokeWidth={0.5} />
        </G>
      );
  }
}
