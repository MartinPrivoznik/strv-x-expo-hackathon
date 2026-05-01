import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { HookahCrown } from '@/components/shisha/hookah-crown';
import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import { TEA_BY_ID } from '@/components/tea/teas';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { type CreateOrderInput, createOrder } from '@/lib/firestore';
import { ingredientArrayToPercents } from '@/lib/shisha';
import { ingredientPercentages, useOrder } from '@/store/order-store';
import { useTable } from '@/store/table-store';

const STRENGTH_LABEL = ['', 'Whisper', 'Soft', 'Easy', 'Mellow', 'Balanced', 'Warm', 'Bold', 'Strong', 'Fierce', 'Inferno'];

export default function ShishaConfirmScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { table } = useTable();
  const { shisha, tea, resetShisha, resetTea } = useOrder();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const teaInOrder =
    !!(tea.method && tea.teaId && tea.category && tea.teaware);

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
        };
      }
      return createOrder(input);
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSubmitted(true);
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

  if (submitted) {
    return (
      <SuccessView
        onDone={() => {
          resetShisha();
          resetTea();
          router.replace('/(access)/home');
        }}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={3} totalSteps={3} eyebrow="Shisha · Step 3 of 3" />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>Almost ready</ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Take a last look. We&apos;ll prepare it just like this.
          </ThemedText>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.bowlMini, { backgroundColor: palette.surfaceAlt }]}>
            <HookahCrown ingredients={shisha.ingredients} scale={0.7} />
          </View>

          <View style={{ gap: Spacing.md, paddingTop: Spacing.lg }}>
            <ThemedText variant="eyebrow" muted>Composition</ThemedText>
            {breakdown.map(({ id, percent }) => {
              const ing = INGREDIENT_BY_ID[id];
              return (
                <View key={id} style={styles.breakdownRow}>
                  <View style={styles.breakdownLabel}>
                    <View style={[styles.swatch, { backgroundColor: ing.color }]} />
                    <ThemedText variant="body" rounded>{ing.name}</ThemedText>
                  </View>
                  <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>{percent}%</ThemedText>
                </View>
              );
            })}
          </View>

          <View style={[styles.divider, { backgroundColor: palette.border }]} />

          <View style={styles.row}>
            <ThemedText variant="eyebrow" muted>Heat</ThemedText>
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
            <ThemedText variant="eyebrow" muted>Table</ThemedText>
            <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
              {table?.label ?? 'Table'}
            </ThemedText>
          </View>

          {teaInOrder ? (
            <>
              <View style={[styles.divider, { backgroundColor: palette.border }]} />
              <View style={styles.row}>
                <ThemedText variant="eyebrow" muted>Tea</ThemedText>
                <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                  {TEA_BY_ID[tea.teaId!]?.name ?? tea.teaId} · {tea.temperature}°C
                </ThemedText>
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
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
    </Screen>
  );
}

function SuccessView({ onDone }: { onDone: () => void }) {
  const palette = useThemePalette();
  const scale = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(120, withSpring(1, { damping: 10, stiffness: 160 }));
    ring.value = withDelay(80, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
  }, [scale, ring]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.6 + ring.value * 0.6 }],
    opacity: 1 - ring.value,
  }));

  return (
    <Screen>
      <View style={styles.successWrap}>
        <View style={styles.checkArea}>
          <Animated.View style={[styles.ring, { borderColor: palette.primary }, ringStyle]} />
          <Animated.View style={[styles.check, { backgroundColor: palette.primary }, checkStyle]}>
            <Ionicons name="checkmark" size={48} color={palette.background} />
          </Animated.View>
        </View>

        <ThemedText variant="display" rounded align="center" style={{ marginTop: Spacing.xl, fontWeight: '700' }}>
          On its way
        </ThemedText>
        <ThemedText variant="body" muted align="center" style={{ marginTop: Spacing.sm, maxWidth: 320 }}>
          We&apos;re preparing your bowl. Settle in — it&apos;ll find you in a few minutes.
        </ThemedText>
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Button label="Back to menu" onPress={onDone} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { paddingBottom: Spacing.xxxl, paddingHorizontal: Spacing.xl, gap: Spacing.xl },
  intro: {},
  summaryCard: {
    gap: Spacing.md,
  },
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
    minWidth: 32, height: 28, borderRadius: Radius.pill,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xl },
  checkArea: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    width: 160, height: 160,
    borderRadius: 80,
    borderWidth: 2,
  },
  check: {
    width: 96, height: 96, borderRadius: 48,
    alignItems: 'center', justifyContent: 'center',
  },
});
