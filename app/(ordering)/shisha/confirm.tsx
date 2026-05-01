import { useMutation } from '@tanstack/react-query';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { createOrder } from '@/lib/firestore';
import { ingredientLabel } from '@/lib/shisha';
import { buildShishaPayload, useOrderStore } from '@/store/order-store';
import { useTableStore } from '@/store/table-store';

export default function ShishaConfirmScreen() {
  const builder = useOrderStore((s) => s.builder);
  const reset = useOrderStore((s) => s.reset);
  const tableId = useTableStore((s) => s.tableId);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [error, setError] = useState<string | null>(null);

  const submit = useMutation({
    mutationFn: async () => {
      if (!builder || builder.type !== 'shisha') throw new Error('Order not ready');
      if (!tableId) throw new Error('No table assigned');
      return createOrder({
        tableId,
        type: 'shisha',
        payload: buildShishaPayload(builder),
      });
    },
    onSuccess: (id) => {
      haptics.success();
      reset();
      router.replace({
        pathname: '/(ordering)/success',
        params: { type: 'shisha', orderId: id },
      });
    },
    onError: (err) => {
      haptics.error();
      setError(err instanceof Error ? err.message : 'Failed to submit order');
    },
  });

  if (!builder || builder.type !== 'shisha') return <Redirect href="/(ordering)/shisha" />;

  const ingredientEntries = Object.entries(builder.ingredients) as [
    Parameters<typeof ingredientLabel>[0],
    number,
  ][];

  return (
    <Screen scroll>
      <StepHeader
        title="Review and order"
        subtitle="Check your selection. Tap order to send it to the bar."
        step={3}
        totalSteps={3}
      />

      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <ThemedText style={[styles.sectionTitle, { color: palette.textMuted }]}>
          Bowl composition
        </ThemedText>
        <View style={{ gap: 8 }}>
          {ingredientEntries.map(([id, percent]) => (
            <View key={id} style={styles.row}>
              <ThemedText style={styles.rowLabel}>{ingredientLabel(id)}</ThemedText>
              <ThemedText style={[styles.rowValue, { color: palette.primary }]}>
                {percent}%
              </ThemedText>
            </View>
          ))}
        </View>
        <View style={[styles.divider, { backgroundColor: palette.border }]} />
        <View style={styles.row}>
          <ThemedText style={styles.rowLabel}>Strength</ThemedText>
          <ThemedText style={[styles.rowValue, { color: palette.primary }]}>
            {builder.strength} / 10
          </ThemedText>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          label="Send order"
          size="lg"
          loading={submit.isPending}
          hapticOnPress={null}
          onPress={() => {
            setError(null);
            submit.mutate();
          }}
        />
        <Button
          label="Edit selection"
          variant="ghost"
          hapticOnPress="light"
          disabled={submit.isPending}
          onPress={() => router.back()}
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

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 16,
  },
  rowValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.sans,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.sm,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
});
