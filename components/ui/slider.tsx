import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';

type SliderProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
};

export function Slider({ value, min, max, step = 1, onChange }: SliderProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [width, setWidth] = useState(0);
  const drag = useSharedValue(0);
  const active = useSharedValue(0);
  const lastEmitted = useSharedValue(value);

  const range = max - min;

  const emit = useCallback(
    (v: number) => {
      onChange(v);
      if (v === min || v === max) haptics.rigid();
      else haptics.light();
    },
    [onChange, min, max],
  );

  // Sync the thumb to external `value` whenever it (or width) changes and we're not dragging.
  useEffect(() => {
    if (width <= 0) return;
    if (active.value === 1) return;
    const px = ((value - min) / range) * width;
    drag.value = withSpring(px, { damping: 18, stiffness: 220 });
    lastEmitted.value = value;
  }, [value, width, min, range, drag, active, lastEmitted]);

  const tap = Gesture.Tap().onEnd((e) => {
    'worklet';
    if (width <= 0) return;
    const clamped = Math.max(0, Math.min(width, e.x));
    const raw = (clamped / width) * range + min;
    const next = Math.round(raw / step) * step;
    drag.value = withSpring(((next - min) / range) * width, {
      damping: 18,
      stiffness: 220,
    });
    if (next !== lastEmitted.value) {
      lastEmitted.value = next;
      runOnJS(emit)(next);
    }
  });

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      active.value = withSpring(1);
    })
    .onUpdate((e) => {
      'worklet';
      if (width <= 0) return;
      const clamped = Math.max(0, Math.min(width, e.x));
      const raw = (clamped / width) * range + min;
      const next = Math.round(raw / step) * step;
      drag.value = ((next - min) / range) * width;
      if (next !== lastEmitted.value) {
        lastEmitted.value = next;
        runOnJS(emit)(next);
      }
    })
    .onFinalize(() => {
      'worklet';
      active.value = withSpring(0);
    });

  const composed = Gesture.Race(pan, tap);

  const fillStyle = useAnimatedStyle(() => ({
    width: drag.value,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: drag.value - 14 },
      { scale: 1 + active.value * 0.15 },
    ],
  }));

  return (
    <GestureDetector gesture={composed}>
      <View
        style={styles.wrapper}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <View
          style={[styles.track, { backgroundColor: palette.surfaceMuted }]}
          pointerEvents="none"
        >
          <Animated.View
            style={[styles.fill, { backgroundColor: palette.primary }, fillStyle]}
          />
        </View>
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: palette.primary,
              borderColor: palette.background,
            },
            thumbStyle,
          ]}
          pointerEvents="none"
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 44,
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  thumb: {
    position: 'absolute',
    top: '50%',
    marginTop: -14,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
  },
});
