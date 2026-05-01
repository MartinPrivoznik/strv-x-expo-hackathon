import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import type { Ingredient } from '@/components/shisha/ingredients';

type Props = {
  ingredient: Ingredient;
  count: number; // number of layers (each = 10%)
  disabled?: boolean;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function IngredientPill({ ingredient, count, disabled, onPress }: Props) {
  const palette = useThemePalette();
  const press = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.05 }],
  }));

  const percent = count * 10;

  return (
    <AnimatedPressable
      onPressIn={() => { press.value = withTiming(1, { duration: 80 }); }}
      onPressOut={() => { press.value = withSpring(0, { damping: 12, stiffness: 200 }); }}
      onPress={() => {
        if (disabled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={[
        styles.pill,
        {
          backgroundColor: palette.surface,
          borderColor: count > 0 ? ingredient.color : palette.border,
          borderWidth: count > 0 ? 2 : 1,
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      <View style={[styles.swatch, { backgroundColor: ingredient.color }]}>
        <ThemedText variant="body" style={styles.emoji}>
          {ingredient.emoji}
        </ThemedText>
      </View>
      <View style={{ flex: 1 }}>
        <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
          {ingredient.name}
        </ThemedText>
        {count > 0 ? (
          <ThemedText variant="micro" muted>
            {percent}%
          </ThemedText>
        ) : null}
      </View>
      <View style={[styles.add, { backgroundColor: count > 0 ? ingredient.color : palette.surfaceAlt }]}>
        <ThemedText variant="body" rounded style={{ fontWeight: '700', color: count > 0 ? '#fff' : palette.text }}>
          +
        </ThemedText>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingLeft: Spacing.sm,
    paddingRight: Spacing.md,
    borderRadius: Radius.pill,
  },
  swatch: {
    width: 44, height: 44, borderRadius: Radius.pill,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  add: {
    width: 32, height: 32, borderRadius: Radius.pill,
    alignItems: 'center', justifyContent: 'center',
  },
});
