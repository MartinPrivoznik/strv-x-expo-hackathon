import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import type { TeaMethod } from '@/store/order-store';

type Props = {
  method: TeaMethod;
  /** Body color — typically the tea-family color (one per category). */
  vesselColor?: string;
  /** Tea-inside color visible through a glass teapot — typically the leaf color. */
  liquidColor?: string;
  size?: number;
};

export function Teapot({ method, vesselColor, liquidColor, size = 120 }: Props) {
  const isClay = method === 'gongfu';

  // Default tones if no tea picked yet
  const fallbackBody = isClay ? '#7A4F2C' : 'rgba(220, 235, 240, 0.45)';
  const body = vesselColor ?? fallbackBody;
  const tea = liquidColor ?? vesselColor ?? 'rgba(180, 150, 90, 0.6)';
  const accent = darken(body, 0.18);
  const border = darken(body, 0.4);

  return (
    <Animated.View
      entering={FadeIn.duration(380)}
      exiting={FadeOut.duration(180)}
      layout={LinearTransition.springify().damping(18).stiffness(180)}
      style={[styles.wrap, { width: size * 1.6, height: size }]}
    >
      {/* Knob */}
      <View
        style={[
          styles.knob,
          {
            width: size * 0.14,
            height: size * 0.14,
            backgroundColor: accent,
            borderColor: border,
          },
        ]}
      />

      {/* Lid */}
      <View
        style={[
          styles.lid,
          {
            width: size * 0.55,
            height: size * 0.16,
            backgroundColor: body,
            borderColor: border,
          },
        ]}
      />

      {/* Body */}
      <View
        style={[
          styles.body,
          {
            width: size * 1.05,
            height: size * 0.66,
            backgroundColor: body,
            borderColor: border,
          },
        ]}
      >
        {/* Glass-style: show "tea inside" liquid line if not clay */}
        {!isClay ? (
          <View
            style={[
              styles.tea,
              {
                backgroundColor: tea,
                opacity: 0.85,
              },
            ]}
          />
        ) : null}
        <View style={styles.gloss} />
      </View>

      {/* Spout */}
      <View
        style={[
          styles.spout,
          {
            width: size * 0.36,
            height: size * 0.2,
            backgroundColor: body,
            borderColor: border,
          },
        ]}
      />

      {/* Handle */}
      <View
        style={[
          styles.handle,
          {
            width: size * 0.22,
            height: size * 0.4,
            borderColor: body,
          },
        ]}
      />
    </Animated.View>
  );
}

// Quick HSL-free darken via hex blending toward black.
// Accepts hex (#rrggbb) or rgba — falls back gracefully.
function darken(color: string, amount: number): string {
  if (color.startsWith('#') && (color.length === 7 || color.length === 4)) {
    const hex = color.length === 4
      ? '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3]
      : color;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const t = Math.max(0, Math.min(1, amount));
    const blend = (c: number) => Math.round(c * (1 - t));
    return `rgb(${blend(r)}, ${blend(g)}, ${blend(b)})`;
  }
  return color; // rgba / named — just return original
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  knob: {
    position: 'absolute',
    top: 0,
    borderRadius: 999,
    borderWidth: 1.5,
    zIndex: 4,
  },
  lid: {
    position: 'absolute',
    top: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    zIndex: 3,
  },
  body: {
    borderRadius: Radius.xl * 1.2,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderWidth: 1.5,
    marginTop: 6,
    overflow: 'hidden',
    zIndex: 2,
  },
  tea: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: '55%',
  },
  gloss: {
    position: 'absolute',
    top: '20%',
    left: '15%',
    width: '20%',
    height: '20%',
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.18)',
    transform: [{ rotate: '-25deg' }],
  },
  spout: {
    position: 'absolute',
    left: 8,
    bottom: 18,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    transform: [{ rotate: '-25deg' }],
    zIndex: 1,
  },
  handle: {
    position: 'absolute',
    right: 6,
    bottom: 14,
    borderRadius: 999,
    borderWidth: 5,
    zIndex: 1,
  },
});
