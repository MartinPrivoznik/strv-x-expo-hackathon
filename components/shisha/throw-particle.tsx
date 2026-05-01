import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { IngredientShape } from '@/components/shisha/ingredient-shape';
import type { IngredientId } from '@/store/order-store';

export type ThrowParticleSpec = {
  id: string;
  ingredientId: IngredientId;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  arcHeight: number;
  rotateDeg: number;
  duration: number;
  startDelay: number;
  size: number;
  miss: boolean;
};

type Props = {
  particle: ThrowParticleSpec;
  onComplete: (id: string) => void;
};

export function ThrowParticle({ particle, onComplete }: Props) {
  const t = useSharedValue(0);
  const visible = useSharedValue(0);

  useEffect(() => {
    visible.value = withDelay(particle.startDelay, withTiming(1, { duration: 1 }));
    t.value = withDelay(
      particle.startDelay,
      withTiming(
        1,
        { duration: particle.duration, easing: Easing.linear },
        (finished) => {
          if (finished) runOnJS(onComplete)(particle.id);
        },
      ),
    );
    return () => {
      cancelAnimation(t);
      cancelAnimation(visible);
    };
  }, [particle.id, particle.duration, particle.startDelay, t, visible, onComplete]);

  const { startX, startY, endX, endY, arcHeight, rotateDeg, miss, size } = particle;

  const style = useAnimatedStyle(() => {
    if (visible.value < 1) {
      return { opacity: 0, transform: [{ translateX: startX - size / 2 }, { translateY: startY - size / 2 }] };
    }
    const p = t.value;
    const x = startX + (endX - startX) * p;
    const arcY = -arcHeight * Math.sin(p * Math.PI);
    const y = startY + (endY - startY) * p + arcY;
    const fadeStart = miss ? 0.85 : 0.78;
    const opacity = p < fadeStart ? 1 : 1 - (p - fadeStart) / (1 - fadeStart);
    const scale = miss
      ? 0.85 + 0.15 * Math.sin(p * Math.PI)
      : 0.9 + 0.2 * Math.sin(p * Math.PI) - Math.max(0, p - 0.78) * 1.6;
    return {
      transform: [
        { translateX: x - size / 2 },
        { translateY: y - size / 2 },
        { rotate: `${rotateDeg * p}deg` },
        { scale: Math.max(0.2, scale) },
      ],
      opacity,
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.particle, { width: size, height: size }, style]}
    >
      <IngredientShape id={particle.ingredientId} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
