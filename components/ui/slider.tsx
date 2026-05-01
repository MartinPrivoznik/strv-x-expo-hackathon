import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useThemePalette } from '@/components/ui/screen';

type Props = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  trackColor?: string;
  fillColor?: string;
};

const TRACK_HEIGHT = 8;
const KNOB_SIZE = 32;
// Generous touch area — taps up to ~16px above/below the track still register
// on the slider instead of leaking through to a parent pager.
const HITBOX_HEIGHT = 64;
const KNOB_TOP = (HITBOX_HEIGHT - KNOB_SIZE) / 2;
const FILL_TOP = (HITBOX_HEIGHT - TRACK_HEIGHT) / 2;

export function Slider({ value, min, max, step = 1, onChange, trackColor, fillColor }: Props) {
  const palette = useThemePalette();
  const [width, setWidth] = useState(0);
  const knobX = useSharedValue(0);
  const lastEmitted = useSharedValue(value);

  const range = max - min;

  // sync from props when width known
  if (width > 0) {
    const targetX = ((value - min) / range) * (width - KNOB_SIZE);
    if (Math.abs(knobX.value - targetX) > 0.5 && lastEmitted.value !== value) {
      knobX.value = targetX;
      lastEmitted.value = value;
    } else if (knobX.value === 0 && value !== min) {
      knobX.value = targetX;
    }
  }

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    knobX.value = ((value - min) / range) * (w - KNOB_SIZE);
  };

  const emit = (val: number) => {
    if (val !== lastEmitted.value) {
      lastEmitted.value = val;
      onChange(val);
      if (val === min || val === max) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      } else {
        Haptics.selectionAsync();
      }
    }
  };

  const startX = useSharedValue(0);
  const pan = Gesture.Pan()
    // Fail fast on vertical drags so a parent vertical scroll can take over,
    // but otherwise grab horizontal pans aggressively before a parent pager does.
    .activeOffsetX([-3, 3])
    .failOffsetY([-12, 12])
    .onBegin(() => {
      startX.value = knobX.value;
    })
    .onUpdate((e) => {
      const next = Math.max(0, Math.min(width - KNOB_SIZE, startX.value + e.translationX));
      knobX.value = next;
      const ratio = next / (width - KNOB_SIZE);
      const raw = min + ratio * range;
      const stepped = Math.round(raw / step) * step;
      runOnJS(emit)(stepped);
    });

  const tap = Gesture.Tap().onEnd((e) => {
    const next = Math.max(0, Math.min(width - KNOB_SIZE, e.x - KNOB_SIZE / 2));
    knobX.value = withSpring(next, { damping: 18, stiffness: 220 });
    const ratio = next / (width - KNOB_SIZE);
    const raw = min + ratio * range;
    const stepped = Math.round(raw / step) * step;
    runOnJS(emit)(stepped);
  });

  const composed = Gesture.Race(pan, tap);

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: knobX.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: knobX.value + KNOB_SIZE / 2,
  }));

  return (
    <GestureDetector gesture={composed}>
      <View style={styles.container} onLayout={onLayout}>
        <View style={[styles.track, { backgroundColor: trackColor ?? palette.border }]} />
        <Animated.View
          style={[styles.fill, { backgroundColor: fillColor ?? palette.primary }, fillStyle]}
        />
        <Animated.View
          style={[
            styles.knob,
            { backgroundColor: palette.surface, borderColor: palette.primary, shadowColor: palette.text },
            knobStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HITBOX_HEIGHT,
    justifyContent: 'center',
  },
  track: {
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT,
    width: '100%',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: FILL_TOP,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT,
  },
  knob: {
    position: 'absolute',
    left: 0,
    top: KNOB_TOP,
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: Radius.pill,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
});
