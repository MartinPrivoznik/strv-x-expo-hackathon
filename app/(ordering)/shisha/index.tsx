import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { BowlProgress } from '@/components/shisha/bowl-progress';
import { IngredientButton } from '@/components/shisha/ingredient-button';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { SHISHA_INGREDIENTS } from '@/lib/shisha';
import { SHISHA_MAX, useOrderStore } from '@/store/order-store';

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default function ShishaBuildScreen() {
  const builder = useOrderStore((s) => s.builder);
  const startShisha = useOrderStore((s) => s.startShisha);
  const addIngredient = useOrderStore((s) => s.addIngredient);
  const undoShisha = useOrderStore((s) => s.undoShisha);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  // If we land here without a builder, start a fresh shisha session.
  useEffect(() => {
    if (!builder || builder.type !== 'shisha') startShisha();
  }, [builder, startShisha]);

  const total = useMemo(() => {
    if (!builder || builder.type !== 'shisha') return 0;
    return Object.values(builder.ingredients).reduce((a, b) => a + (b ?? 0), 0);
  }, [builder]);

  const isFull = total >= SHISHA_MAX;
  const canUndo = builder?.type === 'shisha' && builder.history.length > 0;

  const handleAdd = useCallback(
    (id: typeof SHISHA_INGREDIENTS[number]['id']) => {
      const added = addIngredient(id);
      if (!added) {
        haptics.warning();
        return;
      }
      const willBeFull = total + 10 >= SHISHA_MAX;
      if (willBeFull) haptics.medium();
      else haptics.light();
    },
    [addIngredient, total],
  );

  if (builder && builder.type === 'tea') return <Redirect href="/(ordering)/tea" />;
  if (!builder) return null;

  return (
    <Screen scroll>
      <StepHeader
        title="Build your bowl"
        subtitle="Tap ingredients to fill the bowl in 10% steps. Reach 100% to continue."
        step={1}
        totalSteps={3}
        onBack={() => router.replace('/(access)/home')}
      />

      <View style={styles.bowlSection}>
        <BowlProgress total={total} />
      </View>

      <View style={styles.actionsRow}>
        <Button
          label="Undo"
          variant="ghost"
          disabled={!canUndo}
          hapticOnPress="light"
          onPress={undoShisha}
          leading={<IconSymbol name="arrow.uturn.backward" size={18} color={palette.text} />}
        />
      </View>

      <View style={styles.grid}>
        {chunk(SHISHA_INGREDIENTS, 3).map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((ing) => {
              const percent =
                builder.type === 'shisha' ? builder.ingredients[ing.id] ?? 0 : 0;
              return (
                <View key={ing.id} style={styles.cell}>
                  <IngredientButton
                    name={ing.name}
                    emoji={ing.emoji}
                    percent={percent}
                    disabled={isFull}
                    onPress={() => handleAdd(ing.id)}
                  />
                </View>
              );
            })}
            {row.length < 3
              ? Array.from({ length: 3 - row.length }).map((_, i) => (
                  <View key={`spacer-${i}`} style={styles.cell} />
                ))
              : null}
          </View>
        ))}
      </View>

      <View style={styles.continueWrapper}>
        <ThemedText style={[styles.helper, { color: palette.textMuted }]}>
          {isFull
            ? 'Bowl is full. Continue to set the strength.'
            : `${SHISHA_MAX - total}% remaining`}
        </ThemedText>
        <Button
          label="Continue"
          size="lg"
          disabled={!isFull}
          hapticOnPress="light"
          onPress={() => router.push('/(ordering)/shisha/strength')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bowlSection: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: Spacing.md,
  },
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  continueWrapper: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  helper: {
    textAlign: 'center',
    fontSize: 14,
  },
});
