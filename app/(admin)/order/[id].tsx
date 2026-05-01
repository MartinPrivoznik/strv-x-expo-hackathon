import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Colors, Radius, Spacing } from '@/constants/theme';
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

const TEAWARE_LABEL = {
  glass: 'Glass set',
  clay: 'Clay set',
  decorated: 'Decorated set',
} as const;

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const palette = useThemePalette();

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
    onSuccess: () =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    onError: (err) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err instanceof Error ? err.message : 'Failed to update');
    },
  });

  const Header = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <View style={styles.headerWrap}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          hitSlop={12}
          style={[styles.iconBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <Ionicons name="chevron-back" size={20} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }} />
      </View>
      <View style={styles.headerCopy}>
        <ThemedText variant="display" rounded>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );

  if (order === 'loading') {
    return (
      <Screen>
        <Header title="Order" />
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
        <Header title="Not found" />
        <ThemedText variant="body" muted>
          This order doesn&apos;t exist or was removed.
        </ThemedText>
      </Screen>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const tableLabel = table?.label ?? order.tableId;

  return (
    <Screen>
      <Header
        title={tableLabel}
        subtitle={order.type === 'shisha' ? 'Shisha order' : 'Tea order'}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.statusCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.statusRow}>
            <ThemedText variant="eyebrow" muted>
              Current status
            </ThemedText>
            <StatusBadge status={order.status} />
          </View>
          <ThemedText variant="small" muted>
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
                label={
                  mutate.isPending && mutate.variables === 'preparing'
                    ? 'Updating…'
                    : 'Mark as preparing'
                }
                disabled={mutate.isPending}
                haptic={false}
                onPress={() => mutate.mutate('preparing')}
              />
            ) : null}
            {order.status !== 'ready' ? (
              <Button
                label={
                  mutate.isPending && mutate.variables === 'ready'
                    ? 'Updating…'
                    : 'Mark as ready'
                }
                variant="secondary"
                disabled={mutate.isPending}
                haptic={false}
                onPress={() => mutate.mutate('ready')}
              />
            ) : null}
            <Button
              label={
                mutate.isPending && mutate.variables === 'cancelled'
                  ? 'Cancelling…'
                  : 'Cancel order'
              }
              variant="ghost"
              disabled={mutate.isPending}
              haptic={false}
              onPress={() => mutate.mutate('cancelled')}
              style={{ borderColor: palette.danger }}
            />
          </View>
        ) : (
          <View
            style={[
              styles.tombstone,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
          >
            <ThemedText variant="small" muted>
              This order has been cancelled.
            </ThemedText>
          </View>
        )}
      </ScrollView>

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
  // Defensive: support both the Record shape (`{apple: 30, mint: 20}`)
  // and any legacy array shapes that may exist in older Firestore docs.
  const entries: [string, number][] = (() => {
    const raw = order.payload.ingredients as unknown;
    if (Array.isArray(raw)) {
      // Old shape variants we've seen:
      //   ['apple', 'apple', 'mango']   -> count occurrences * 10
      //   [{id, percent}]                -> destructure
      const counts: Record<string, number> = {};
      for (const item of raw) {
        if (typeof item === 'string') {
          counts[item] = (counts[item] ?? 0) + 10;
        } else if (item && typeof item === 'object') {
          const obj = item as { id?: string; percent?: number };
          if (obj.id) counts[obj.id] = (counts[obj.id] ?? 0) + (obj.percent ?? 0);
        }
      }
      return Object.entries(counts);
    }
    if (raw && typeof raw === 'object') {
      return Object.entries(raw as Record<string, number>);
    }
    return [];
  })();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <ThemedText variant="eyebrow" muted>
        Bowl composition
      </ThemedText>
      <View style={{ gap: 6 }}>
        {entries.map(([id, percent]) => (
          <View key={id} style={styles.row}>
            <ThemedText variant="body">{ingredientLabel(id)}</ThemedText>
            <ThemedText variant="body" rounded color={palette.accent} style={{ fontWeight: '600' }}>
              {percent}%
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      <View style={styles.row}>
        <ThemedText variant="body">Strength</ThemedText>
        <ThemedText variant="body" rounded color={palette.accent} style={{ fontWeight: '600' }}>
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
      <ThemedText variant="eyebrow" muted>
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
      <ThemedText variant="body">{label}</ThemedText>
      <ThemedText variant="body" rounded color={palette.accent} style={{ fontWeight: '600' }}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    paddingBottom: Spacing.md,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerCopy: {
    paddingTop: Spacing.xs,
  },
  scroll: {
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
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
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.xs,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  tombstone: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
});
