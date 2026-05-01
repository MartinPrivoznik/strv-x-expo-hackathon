import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { HookahCrown } from '@/components/shisha/hookah-crown';
import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import { TEA_BY_ID } from '@/components/tea/teas';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { type CreateOrderInput, createOrder } from '@/lib/firestore';
import { SHISHA_PRICE_CZK, formatCzk } from '@/lib/pricing';
import { ingredientArrayToPercents } from '@/lib/shisha';
import { ingredientPercentages, useOrder } from '@/store/order-store';
import { useTable } from '@/store/table-store';

const STRENGTH_LABEL = [
  '',
  'Whisper',
  'Soft',
  'Easy',
  'Mellow',
  'Balanced',
  'Warm',
  'Bold',
  'Strong',
  'Fierce',
  'Inferno',
];

type Props = {
  /** Called once the order has been successfully written to Firestore. */
  onSubmitted: () => void;
};

export function ConfirmStep({ onSubmitted }: Props) {
  const palette = useThemePalette();
  const router = useRouter();
  const { table } = useTable();
  const { shisha, tea } = useOrder();
  const [error, setError] = useState<string | null>(null);

  const teaInOrder = !!(tea.method && tea.teaId && tea.category && tea.teaware);
  const teaSelected = tea.teaId ? TEA_BY_ID[tea.teaId] : null;
  const teaPrice = teaInOrder && teaSelected ? teaSelected.priceCzk : 0;
  const totalCzk = SHISHA_PRICE_CZK + teaPrice;

  const breakdown = useMemo(() => {
    const pct = ingredientPercentages(shisha.ingredients);
    return Object.entries(pct)
      .filter(([, v]) => v > 0)
      .map(([id, v]) => ({ id: id as keyof typeof pct, percent: v }))
      .sort((a, b) => b.percent - a.percent);
  }, [shisha.ingredients]);

  const submit = useMutation({
    mutationFn: async () => {
      if (!table) throw new Error('No table assigned');
      const input: CreateOrderInput = { tableId: table.id };
      if (shisha.ingredients.length > 0) {
        input.shisha = {
          ingredients: ingredientArrayToPercents(shisha.ingredients),
          strength: shisha.strength,
          priceCzk: SHISHA_PRICE_CZK,
        };
      }
      if (teaInOrder) {
        const selected = TEA_BY_ID[tea.teaId!];
        input.tea = {
          prep: tea.method!,
          teaId: tea.teaId!,
          teaName: selected?.name ?? tea.teaId!,
          teaGroup: tea.category!,
          teaware: tea.teaware!,
          temperatureC: tea.temperature,
          priceCzk: selected?.priceCzk ?? 0,
        };
      }
      return createOrder(input);
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSubmitted();
    },
    onError: (err) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err instanceof Error ? err.message : 'Failed to send order');
    },
  });

  const handleConfirm = () => {
    setError(null);
    submit.mutate();
  };

  const handleAddTea = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(ordering)/tea/method');
  };

  const canSubmit = shisha.ingredients.length === 10;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
            Almost ready
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Take a last look. We&apos;ll prepare it just like this.
          </ThemedText>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.bowlMini, { backgroundColor: palette.surfaceAlt }]}>
            <HookahCrown ingredients={shisha.ingredients} scale={0.7} />
          </View>

          <View style={{ gap: Spacing.md, paddingTop: Spacing.lg }}>
            <ThemedText variant="eyebrow" muted>
              Composition
            </ThemedText>
            {breakdown.length === 0 ? (
              <ThemedText variant="small" muted>
                No flavors yet — swipe back and pack the crown first.
              </ThemedText>
            ) : (
              breakdown.map(({ id, percent }) => {
                const ing = INGREDIENT_BY_ID[id];
                return (
                  <View key={id} style={styles.breakdownRow}>
                    <View style={styles.breakdownLabel}>
                      <View style={[styles.swatch, { backgroundColor: ing.color }]} />
                      <ThemedText variant="body" rounded>
                        {ing.name}
                      </ThemedText>
                    </View>
                    <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                      {percent}%
                    </ThemedText>
                  </View>
                );
              })
            )}
          </View>

          <View style={[styles.divider, { backgroundColor: palette.border }]} />

          <View style={styles.row}>
            <ThemedText variant="eyebrow" muted>
              Heat
            </ThemedText>
            <View style={styles.heatRight}>
              <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                {STRENGTH_LABEL[shisha.strength]}
              </ThemedText>
              <View style={[styles.heatChip, { backgroundColor: palette.accent }]}>
                <ThemedText variant="small" rounded color="#fff" style={{ fontWeight: '700' }}>
                  {shisha.strength}
                </ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <ThemedText variant="eyebrow" muted>
              Table
            </ThemedText>
            <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
              {table?.label ?? 'Table'}
            </ThemedText>
          </View>

          {teaInOrder ? (
            <>
              <View style={[styles.divider, { backgroundColor: palette.border }]} />
              <View style={styles.row}>
                <ThemedText variant="eyebrow" muted>
                  Tea
                </ThemedText>
                <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                  {TEA_BY_ID[tea.teaId!]?.name ?? tea.teaId} · {tea.temperature}°C
                </ThemedText>
              </View>
            </>
          ) : null}

          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <View style={styles.priceRow}>
            <ThemedText variant="body">Bowl</ThemedText>
            <ThemedText variant="body" rounded muted>
              {formatCzk(SHISHA_PRICE_CZK)}
            </ThemedText>
          </View>
          {teaInOrder && teaSelected ? (
            <View style={styles.priceRow}>
              <ThemedText variant="body">{teaSelected.name}</ThemedText>
              <ThemedText variant="body" rounded muted>
                {formatCzk(teaSelected.priceCzk)}
              </ThemedText>
            </View>
          ) : null}
          <View style={[styles.totalRow, { borderTopColor: palette.border }]}>
            <ThemedText variant="subtitle" rounded style={{ fontWeight: '700' }}>
              Total
            </ThemedText>
            <ThemedText variant="subtitle" rounded color={palette.accent} style={{ fontWeight: '700' }}>
              {formatCzk(totalCzk)}
            </ThemedText>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { borderTopColor: palette.border, backgroundColor: palette.background },
        ]}
      >
        {!teaInOrder ? (
          <Button
            label="Add tea to order"
            variant="secondary"
            onPress={handleAddTea}
            iconLeft={<Ionicons name="leaf-outline" size={18} color={palette.text} />}
          />
        ) : null}
        <Button
          label={submit.isPending ? 'Sending…' : 'Send order'}
          onPress={handleConfirm}
          disabled={!canSubmit || submit.isPending}
          iconRight={<Ionicons name="checkmark" size={20} color={palette.background} />}
          style={teaInOrder ? undefined : { marginTop: Spacing.sm }}
        />
      </View>

      <Toast
        visible={!!error}
        message={error ?? ''}
        variant="error"
        onDismiss={() => setError(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: Spacing.xxxl, paddingHorizontal: Spacing.xl, gap: Spacing.xl },
  intro: {},
  summaryCard: { gap: Spacing.md },
  bowlMini: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: Radius.lg,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  divider: { height: 1, marginVertical: Spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  heatRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  heatChip: {
    minWidth: 32,
    height: 28,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
    borderTopWidth: 1,
  },
});
