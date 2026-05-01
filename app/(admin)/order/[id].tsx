import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { StepHeader } from '@/components/ui/step-header';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import {
  type Order,
  type OrderStatus,
  type Table,
  getTableById,
  subscribeOrder,
  updateOrderStatus,
} from '@/lib/firestore';
import { ingredientLabel } from '@/lib/shisha';
import { TEA_GROUP_LABELS } from '@/lib/teas';

const TEAWARE_LABEL = { glass: 'Glass set', clay: 'Clay set', decorated: 'Decorated set' } as const;

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [order, setOrder] = useState<Order | null | 'loading'>('loading');
  const [table, setTable] = useState<Table | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeOrder(id, (o) => setOrder(o));
    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (!order || order === 'loading') return;
    let cancelled = false;
    (async () => {
      try {
        const t = await getTableById(order.tableId);
        if (!cancelled) setTable(t);
      } catch {
        // silent
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [order]);

  const mutate = useMutation({
    mutationFn: async (status: OrderStatus) => {
      if (!id) throw new Error('No order id');
      await updateOrderStatus(id, status);
    },
    onSuccess: () => haptics.success(),
    onError: (err) => {
      haptics.error();
      setError(err instanceof Error ? err.message : 'Failed to update');
    },
  });

  if (order === 'loading') {
    return (
      <Screen>
        <StepHeader title="Order" />
        <View style={{ gap: Spacing.md }}>
          <Skeleton height={28} width="40%" />
          <Skeleton height={120} radius={Radius.lg} />
          <Skeleton height={48} radius={Radius.lg} />
          <Skeleton height={48} radius={Radius.lg} />
        </View>
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen>
        <StepHeader title="Order not found" />
        <ThemedText style={{ color: palette.textMuted }}>
          This order doesn’t exist or was removed.
        </ThemedText>
      </Screen>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const tableLabel = table?.label ?? order.tableId;

  return (
    <Screen scroll>
      <StepHeader title={tableLabel} subtitle={order.type === 'shisha' ? 'Shisha order' : 'Tea order'} />

      <View
        style={[
          styles.statusCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.statusRow}>
          <ThemedText style={[styles.eyebrow, { color: palette.textMuted }]}>
            Current status
          </ThemedText>
          <StatusBadge status={order.status} />
        </View>
        <ThemedText style={[styles.timestamp, { color: palette.textMuted }]}>
          Placed {order.createdAt.toDate().toLocaleString()}
        </ThemedText>
      </View>

      {order.type === 'shisha' ? (
        <ShishaSummary order={order} palette={palette} />
      ) : (
        <TeaSummary order={order} palette={palette} />
      )}

      {!isCancelled ? (
        <View style={styles.actions}>
          {order.status !== 'preparing' && order.status !== 'ready' ? (
            <Button
              label="Mark as preparing"
              size="lg"
              loading={mutate.isPending && mutate.variables === 'preparing'}
              hapticOnPress={null}
              onPress={() => mutate.mutate('preparing')}
            />
          ) : null}
          {order.status !== 'ready' ? (
            <Button
              label="Mark as ready"
              size="lg"
              variant="secondary"
              loading={mutate.isPending && mutate.variables === 'ready'}
              hapticOnPress={null}
              onPress={() => mutate.mutate('ready')}
            />
          ) : null}
          <Button
            label="Cancel order"
            variant="danger"
            loading={mutate.isPending && mutate.variables === 'cancelled'}
            hapticOnPress={null}
            onPress={() => mutate.mutate('cancelled')}
          />
        </View>
      ) : (
        <View
          style={[
            styles.tombstone,
            { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
          ]}
        >
          <ThemedText style={[styles.tombstoneText, { color: palette.textMuted }]}>
            This order has been cancelled.
          </ThemedText>
        </View>
      )}

      <Toast
        visible={!!error}
        message={error ?? ''}
        variant="error"
        onDismiss={() => setError(null)}
      />
    </Screen>
  );
}

function ShishaSummary({
  order,
  palette,
}: {
  order: Extract<Order, { type: 'shisha' }>;
  palette: typeof Colors.light;
}) {
  const entries = Object.entries(order.payload.ingredients) as [
    Parameters<typeof ingredientLabel>[0],
    number,
  ][];
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <ThemedText style={[styles.cardTitle, { color: palette.textMuted }]}>
        Bowl composition
      </ThemedText>
      <View style={{ gap: 6 }}>
        {entries.map(([id, percent]) => (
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
          {order.payload.strength} / 10
        </ThemedText>
      </View>
    </View>
  );
}

function TeaSummary({
  order,
  palette,
}: {
  order: Extract<Order, { type: 'tea' }>;
  palette: typeof Colors.light;
}) {
  const p = order.payload;
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <ThemedText style={[styles.cardTitle, { color: palette.textMuted }]}>
        Tea details
      </ThemedText>
      <View style={{ gap: 6 }}>
        <Detail label="Preparation" value={p.prep === 'gongfu' ? 'Gong Fu' : 'Single Brew'} palette={palette} />
        <Detail label="Tea" value={p.teaName} palette={palette} />
        <Detail label="Family" value={TEA_GROUP_LABELS[p.teaGroup]} palette={palette} />
        <Detail label="Teaware" value={TEAWARE_LABEL[p.teaware]} palette={palette} />
        <Detail label="Temperature" value={`${p.temperatureC}°C`} palette={palette} />
      </View>
    </View>
  );
}

function Detail({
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
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <ThemedText style={[styles.rowValue, { color: palette.primary }]}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  timestamp: {
    fontSize: 13,
  },
  card: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  cardTitle: {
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
    fontSize: 15,
  },
  rowValue: {
    fontFamily: Fonts.serif,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.xs,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  tombstone: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  tombstoneText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
