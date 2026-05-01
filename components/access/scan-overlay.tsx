import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const SIZE = 260;
const CORNER = 28;
const STROKE = 3;

export function ScanOverlay() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const reticleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.02 }],
    opacity: 0.85 + pulse.value * 0.15,
  }));

  const tint = palette.primary;

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={[styles.dim, styles.top]} />
      <View style={styles.middle}>
        <View style={[styles.dim, styles.side]} />
        <Animated.View style={[styles.box, reticleStyle]}>
          <View style={[styles.corner, styles.tl, { borderColor: tint }]} />
          <View style={[styles.corner, styles.tr, { borderColor: tint }]} />
          <View style={[styles.corner, styles.bl, { borderColor: tint }]} />
          <View style={[styles.corner, styles.br, { borderColor: tint }]} />
        </Animated.View>
        <View style={[styles.dim, styles.side]} />
      </View>
      <View style={[styles.dim, styles.bottom]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  dim: { backgroundColor: 'rgba(0,0,0,0.55)' },
  top: { width: '100%', flex: 1 },
  bottom: { width: '100%', flex: 1 },
  middle: { flexDirection: 'row', height: SIZE },
  side: { flex: 1 },
  box: {
    width: SIZE,
    height: SIZE,
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#fff',
  },
  tl: { top: 0, left: 0, borderTopWidth: STROKE, borderLeftWidth: STROKE, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderTopWidth: STROKE, borderRightWidth: STROKE, borderTopRightRadius: 4 },
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: STROKE,
    borderLeftWidth: STROKE,
    borderBottomLeftRadius: 4,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: STROKE,
    borderRightWidth: STROKE,
    borderBottomRightRadius: 4,
  },
});
