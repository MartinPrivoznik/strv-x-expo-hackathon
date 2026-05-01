import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { BowlVisual } from '@/components/shisha/bowl-visual';
import { INGREDIENTS } from '@/components/shisha/ingredients';
import { IngredientPill } from '@/components/shisha/ingredient-pill';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { ingredientPercentages, useOrder } from '@/store/order-store';

export default function ShishaBuildScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { shisha, addIngredient, undoIngredient, resetShisha } = useOrder();

  const fillCount = shisha.ingredients.length;
  const fillPercent = fillCount * 10;
  const isFull = fillCount >= 10;

  const percentages = useMemo(() => ingredientPercentages(shisha.ingredients), [shisha.ingredients]);

  // Pulse the percent number when it reaches 100
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (isFull) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      pulse.value = withSequence(
        withSpring(1.15, { damping: 6, stiffness: 220 }),
        withSpring(1, { damping: 8, stiffness: 200 }),
      );
    }
  }, [isFull, pulse]);

  // Subtle bowl float
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400 }),
        withTiming(0, { duration: 2400 }),
      ),
      -1,
      true,
    );
  }, [float]);
  const bowlStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -2 + float.value * -6 }],
  }));

  const percentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={1} totalSteps={3} eyebrow="Shisha · Step 1 of 3" />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <ThemedText variant="title" serif>
            Build your bowl
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Tap an ingredient to add a 10% layer. Mix until your bowl is full.
          </ThemedText>
        </View>

        <View style={styles.stage}>
          <Animated.View style={bowlStyle}>
            <BowlVisual ingredients={shisha.ingredients} size={220} />
          </Animated.View>

          <View style={[styles.percentBadge, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Animated.View style={percentStyle}>
              <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
                {fillPercent}%
              </ThemedText>
            </Animated.View>
            <ThemedText variant="micro" muted>
              {isFull ? 'Bowl full' : `${10 - fillCount} layers left`}
            </ThemedText>
          </View>

          <Pressable
            onPress={() => {
              if (fillCount === 0) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              undoIngredient();
            }}
            disabled={fillCount === 0}
            style={[styles.undo, { backgroundColor: palette.surface, borderColor: palette.border, opacity: fillCount === 0 ? 0.4 : 1 }]}
          >
            <Ionicons name="arrow-undo" size={16} color={palette.text} />
            <ThemedText variant="small" rounded>Undo</ThemedText>
          </Pressable>
        </View>

        <View style={styles.list}>
          <View style={styles.listHeader}>
            <ThemedText variant="eyebrow" muted>Ingredients</ThemedText>
            {fillCount > 0 ? (
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid); resetShisha(); }} hitSlop={10}>
                <ThemedText variant="micro" color={palette.danger} style={{ letterSpacing: 1, textTransform: 'uppercase', fontWeight: '600' }}>
                  Reset
                </ThemedText>
              </Pressable>
            ) : null}
          </View>

          {INGREDIENTS.map((ing) => (
            <IngredientPill
              key={ing.id}
              ingredient={ing}
              count={percentages[ing.id] / 10}
              disabled={isFull}
              onPress={() => addIngredient(ing.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
        <Button
          label={isFull ? 'Set the heat' : `Continue (${fillPercent}%)`}
          onPress={() => router.push('/(ordering)/shisha/strength')}
          disabled={!isFull}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { paddingBottom: Spacing.xxxl, gap: Spacing.xl },
  intro: { paddingHorizontal: Spacing.xl },
  stage: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  percentBadge: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    minWidth: 140,
  },
  undo: {
    position: 'absolute',
    top: Spacing.lg,
    right: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  list: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
