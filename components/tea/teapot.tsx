import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { Palette, Radius } from '@/constants/theme';
import type { TeaMethod } from '@/store/order-store';

type Props = {
  method: TeaMethod;
  size?: number;
};

export function Teapot({ method, size = 120 }: Props) {
  const palette = useThemePalette();

  // Gong Fu = clay (Yixing), Single = glass
  const isClay = method === 'gongfu';
  const body = isClay ? Palette.clayDark : 'rgba(220, 235, 240, 0.45)';
  const accent = isClay ? Palette.clay : 'rgba(220, 235, 240, 0.7)';
  const border = isClay ? '#6E3A28' : 'rgba(150, 180, 195, 0.6)';

  return (
    <Animated.View
      entering={FadeIn.duration(450)}
      exiting={FadeOut.duration(180)}
      style={[styles.wrap, { width: size * 1.6, height: size }]}
    >
      {/* Lid */}
      <View
        style={[
          styles.lid,
          {
            width: size * 0.55,
            height: size * 0.18,
            backgroundColor: body,
            borderColor: border,
          },
        ]}
      />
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

      {/* Body */}
      <View
        style={[
          styles.body,
          {
            width: size * 1.05,
            height: size * 0.7,
            backgroundColor: body,
            borderColor: border,
          },
        ]}
      >
        {!isClay ? (
          <View style={[styles.tea, { backgroundColor: palette.gold, opacity: 0.55 }]} />
        ) : null}
        <View style={[styles.shine, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
      </View>

      {/* Spout */}
      <View
        style={[
          styles.spout,
          {
            width: size * 0.32,
            height: size * 0.22,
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
            height: size * 0.42,
            borderColor: body,
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  lid: {
    position: 'absolute',
    top: 8,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    zIndex: 3,
  },
  knob: {
    position: 'absolute',
    top: 0,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    zIndex: 4,
  },
  body: {
    borderRadius: Radius.xl * 1.4,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderWidth: 1.5,
    marginTop: 6,
    overflow: 'hidden',
    zIndex: 2,
  },
  tea: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: '60%',
  },
  shine: {
    position: 'absolute',
    top: '20%',
    left: '15%',
    width: '20%',
    height: '20%',
    borderRadius: 100,
    transform: [{ rotate: '-25deg' }],
  },
  spout: {
    position: 'absolute',
    left: 8,
    bottom: 18,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    transform: [{ rotate: '-25deg' }],
    zIndex: 1,
  },
  handle: {
    position: 'absolute',
    right: 6,
    bottom: 14,
    borderRadius: Radius.pill,
    borderWidth: 5,
    zIndex: 1,
  },
});
