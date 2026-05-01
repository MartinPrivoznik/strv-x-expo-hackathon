import { useMutation } from '@tanstack/react-query';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TeaTray } from '@/components/tea/tea-tray';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { createOrder } from '@/lib/firestore';
import { TEA_GROUP_LABELS } from '@/lib/teas';
import { buildTeaPayload, useOrderStore } from '@/store/order-store';
import { useTableStore } from '@/store/table-store';

const PREP_LABEL = { gongfu: 'Gong Fu', single: 'Single Brew' } as const;
const TEAWARE_LABEL = { glass: 'Glass set', clay: 'Clay set', decorated: 'Decorated set' } as const;

export default function TeaConfirmScreen() {
  const builder = useOrderStore((s) => s.builder);
  const reset = useOrderStore((s) => s.reset);
  const tableId = useTableStore((s) => s.tableId);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [error, setError] = useState<string | null>(null);

  const submit = useMutation({
    mutationFn: async () => {
      if (!builder || builder.type !== 'tea') throw new Error('Order not ready');
      if (!tableId) throw new Error('No table assigned');
      const payload = buildTeaPayload(builder);
      if (!payload) throw new Error('Selection is incomplete');
      return createOrder({ tableId, type: 'tea', payload });
    },
    onSuccess: (id) => {
      haptics.success();
      reset();
      router.replace({
        pathname: '/(ordering)/success',
        params: { type: 'tea', orderId: id },
      });
    },
    onError: (err) => {
      haptics.error();
      setError(err instanceof Error ? err.message : 'Failed to submit order');
    },
  });

  if (!builder || builder.type !== 'tea') return <Redirect href="/(ordering)/tea" />;
  if (!builder.prep || !builder.teaId || !builder.teaware) {
    return <Redirect href="/(ordering)/tea" />;
  }

  return (
    <Screen scroll>
      <StepHeader
        title="Review your tea"
        subtitle="Confirm the details and we’ll begin the brew."
        step={4}
        totalSteps={4}
      />

      <TeaTray
        prep={builder.prep}
        teaName={builder.teaName ?? ''}
        teaware={builder.teaware}
        temperatureC={builder.temperatureC}
      />

      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Row label="Preparation" value={PREP_LABEL[builder.prep]} palette={palette} />
        <Row label="Tea" value={builder.teaName ?? ''} palette={palette} />
        <Row
          label="Family"
          value={builder.teaGroup ? TEA_GROUP_LABELS[builder.teaGroup] : '—'}
          palette={palette}
        />
        <Row label="Teaware" value={TEAWARE_LABEL[builder.teaware]} palette={palette} />
        <Row label="Temperature" value={`${builder.temperatureC}°C`} palette={palette} />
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

function Row({
  label,
  value,
  palette,
}: {
  label: string;
  value: string;
  palette: typeof Colors.light;
}) {
  return (
    <View style={styles.row}>
      <ThemedText style={[styles.rowLabel, { color: palette.textMuted }]}>
        {label}
      </ThemedText>
      <ThemedText style={[styles.rowValue, { color: palette.text }]}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLabel: {
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  rowValue: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
});
