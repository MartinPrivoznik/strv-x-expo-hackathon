import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type IngredientButtonProps = {
  name: string;
  emoji: string;
  percent: number;
  disabled?: boolean;
  onPress: () => void;
};

export function IngredientButton({
  name,
  emoji,
  percent,
  disabled,
  onPress,
}: IngredientButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const scale = useSharedValue(1);
  const tickle = useSharedValue(0);

  useEffect(() => {
    if (percent > 0) {
      tickle.value = withSequence(
        withSpring(1, { damping: 8, stiffness: 200 }),
        withSpring(0, { damping: 16, stiffness: 200 }),
      );
    }
  }, [percent, tickle]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * (1 + tickle.value * 0.05) },
    ],
  }));

  const isActive = percent > 0;

  return (
    <Pressable
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 12, stiffness: 250 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 250 });
      }}
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
      style={styles.pressable}
    >
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: isActive ? palette.surfaceMuted : palette.surface,
            borderColor: isActive ? palette.primary : palette.border,
            borderWidth: isActive ? 2 : StyleSheet.hairlineWidth,
            opacity: disabled ? 0.45 : 1,
          },
          animatedStyle,
        ]}
      >
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={[styles.name, { color: palette.text }]} numberOfLines={1}>
          {name}
        </Text>
        <View
          style={[
            styles.percentPill,
            {
              backgroundColor: isActive ? palette.primary : 'transparent',
              borderColor: palette.border,
            },
          ]}
        >
          <Text
            style={[
              styles.percentText,
              { color: isActive ? '#fff' : palette.textMuted },
            ]}
          >
            {percent}%
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  container: {
    width: '100%',
    minHeight: 120,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emoji: { fontSize: 32, marginTop: 4 },
  name: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: 38,
    alignItems: 'center',
  },
  percentText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
