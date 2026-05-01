import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { IngredientShape } from '@/components/shisha/ingredient-shape';
import type { Ingredient } from '@/components/shisha/ingredients';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';

type Props = {
  ingredient: Ingredient;
  count: number;
  disabled?: boolean;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function IngredientTile({ ingredient, count, disabled, onPress }: Props) {
  const palette = useThemePalette();
  const press = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.06 }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => { press.value = withTiming(1, { duration: 80 }); }}
      onPressOut={() => { press.value = withSpring(0, { damping: 12, stiffness: 220 }); }}
      onPress={() => {
        if (disabled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={[
        styles.tile,
        {
          backgroundColor: palette.surface,
          borderColor: count > 0 ? palette.text : palette.border,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      <View style={styles.shapeWrap}>
        <IngredientShape id={ingredient.id} size={44} />
      </View>
      <ThemedText variant="micro" rounded muted={count === 0} style={styles.label} numberOfLines={1}>
        {ingredient.name}
      </ThemedText>
      {count > 0 ? (
        <View style={[styles.countDot, { backgroundColor: ingredient.color }]}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    aspectRatio: 1,
    borderWidth: 1,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: 2,
    position: 'relative',
  },
  shapeWrap: { alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: '600' },
  countDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
});
