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
  orderTotalCzk,
  subscribeOrder,
  updateOrderStatus,
} from '@/lib/firestore';
import { formatCzk } from '@/lib/pricing';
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
  const isCompleted = order.status === 'completed';
  const isFinal = isCancelled || isCompleted;
  const tableLabel = table?.label ?? order.tableId;
  const subtitle = order.shisha && order.tea
    ? 'Shisha + Tea'
    : order.shisha
      ? 'Shisha'
      : order.tea
        ? 'Tea'
        : 'Order';

  return (
    <Screen>
      <Header title={tableLabel} subtitle={subtitle} />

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

        {order.shisha ? (
          <ShishaSummary shisha={order.shisha} palette={palette} />
        ) : null}
        {order.tea ? <TeaSummary tea={order.tea} palette={palette} /> : null}

        <View
          style={[
            styles.totalCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          {order.shisha ? (
            <View style={styles.priceRow}>
              <ThemedText variant="body">Shisha</ThemedText>
              <ThemedText variant="body" rounded muted>
                {formatCzk(order.shisha.priceCzk ?? 0)}
              </ThemedText>
            </View>
          ) : null}
          {order.tea ? (
            <View style={styles.priceRow}>
              <ThemedText variant="body">{order.tea.teaName}</ThemedText>
              <ThemedText variant="body" rounded muted>
                {formatCzk(order.tea.priceCzk ?? 0)}
              </ThemedText>
            </View>
          ) : null}
          <View style={[styles.totalRow, { borderTopColor: palette.border }]}>
            <ThemedText variant="subtitle" rounded style={{ fontWeight: '700' }}>
              Total
            </ThemedText>
            <ThemedText variant="subtitle" rounded color={palette.accent} style={{ fontWeight: '700' }}>
              {formatCzk(orderTotalCzk(order))}
            </ThemedText>
          </View>
        </View>

        {!isFinal ? (
          <View style={styles.actions}>
            {order.status === 'pending' ? (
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
            {order.status === 'preparing' ? (
              <Button
                label={
                  mutate.isPending && mutate.variables === 'ready'
                    ? 'Updating…'
                    : 'Mark as ready'
                }
                disabled={mutate.isPending}
                haptic={false}
                onPress={() => mutate.mutate('ready')}
              />
            ) : null}
            {order.status === 'ready' ? (
              <Button
                label={
                  mutate.isPending && mutate.variables === 'completed'
                    ? 'Updating…'
                    : 'Mark as completed'
                }
                disabled={mutate.isPending}
                haptic={false}
                onPress={() => mutate.mutate('completed')}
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
              {isCompleted
                ? 'This order has been completed.'
                : 'This order has been cancelled.'}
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
  shisha,
  palette,
}: {
  shisha: NonNullable<Order['shisha']>;
  palette: typeof Colors.light;
}) {
  const entries = Object.entries(shisha.ingredients) as [string, number][];
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <ThemedText variant="eyebrow" muted>
        Shisha · Bowl composition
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
          {shisha.strength} / 10
        </ThemedText>
      </View>
    </View>
  );
}

function TeaSummary({
  tea,
  palette,
}: {
  tea: NonNullable<Order['tea']>;
  palette: typeof Colors.light;
}) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <ThemedText variant="eyebrow" muted>
        Tea · Details
      </ThemedText>
      <View style={{ gap: 6 }}>
        <Detail label="Preparation" value={tea.prep === 'gongfu' ? 'Gong Fu' : 'Single Brew'} palette={palette} />
        <Detail label="Tea" value={tea.teaName} palette={palette} />
        <Detail label="Family" value={TEA_GROUP_LABELS[tea.teaGroup]} palette={palette} />
        <Detail label="Teaware" value={TEAWARE_LABEL[tea.teaware]} palette={palette} />
        <Detail label="Temperature" value={`${tea.temperatureC}°C`} palette={palette} />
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
  totalCard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 4,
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
  tombstone: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
});
