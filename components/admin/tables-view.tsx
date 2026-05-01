import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { TableCard } from '@/components/admin/table-card';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import {
  type Order,
  fetchActiveOrders,
  markTablePaid,
  orderTotalCzk,
} from '@/lib/firestore';
import { formatCzk } from '@/lib/pricing';

type TableGroup = {
  tableId: string;
  tableLabel: string;
  orders: Order[];
  total: number;
  oldest: number;
};

type Props = {
  tableLabels: Record<string, string>;
  /** True when the Tables tab is the visible page. Triggers a refetch on each
   *  transition from false → true. The view does NOT subscribe to live
   *  updates — it would be disruptive to have rows reflow mid-checkout. */
  isActive: boolean;
};

export function TablesView({ tableLabels, isActive }: Props) {
  const palette = useThemePalette();

  const [orders, setOrders] = useState<Order[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [payingTableId, setPayingTableId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; variant: 'error' | 'success' } | null>(null);
  const [errorDismissed, setErrorDismissed] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchActiveOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setHasLoaded(true);
      setRefreshing(false);
    }
  }, []);

  // Fetch on initial mount AND every time the user navigates back to this tab.
  // Using `isActive` here means the list snapshots at navigation time and stays
  // stable while the user is interacting with it.
  useEffect(() => {
    if (isActive) {
      refresh();
    }
  }, [isActive, refresh]);

  const onPullToRefresh = useCallback(() => {
    setRefreshing(true);
    refresh();
  }, [refresh]);

  // Group orders by table, sorted by oldest-first so tables that have been
  // open the longest float to the top — matches a kitchen-display priority.
  const groups = useMemo<TableGroup[]>(() => {
    const map = new Map<string, TableGroup>();
    for (const order of orders) {
      const id = order.tableId;
      const ms = order.createdAt.toMillis ? order.createdAt.toMillis() : Date.now();
      const g = map.get(id);
      if (g) {
        g.orders.push(order);
        g.total += orderTotalCzk(order);
        g.oldest = Math.min(g.oldest, ms);
      } else {
        map.set(id, {
          tableId: id,
          tableLabel: tableLabels[id] ?? id,
          orders: [order],
          total: orderTotalCzk(order),
          oldest: ms,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.oldest - b.oldest);
  }, [orders, tableLabels]);

  const indexUrl = useMemo(() => {
    if (!error) return null;
    const m = error.match(/https:\/\/console\.firebase\.google\.com\/[^\s)]+/);
    return m?.[0] ?? null;
  }, [error]);

  const onFinishPayment = useCallback(
    (tableId: string) => {
      if (payingTableId) return;
      const group = groups.find((g) => g.tableId === tableId);
      if (!group) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      Alert.alert(
        `Close ${group.tableLabel}?`,
        `Mark all ${group.orders.length} ${
          group.orders.length === 1 ? 'order' : 'orders'
        } as paid (${formatCzk(group.total)}). This will move them to Done.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Finish payment',
            style: 'default',
            onPress: async () => {
              setPayingTableId(tableId);
              try {
                const count = await markTablePaid(tableId);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setToast({
                  message: `${group.tableLabel} closed · ${count} ${
                    count === 1 ? 'order' : 'orders'
                  }`,
                  variant: 'success',
                });
                // Refetch so the just-paid orders disappear from the list.
                await refresh();
              } catch (err) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                setToast({
                  message:
                    err instanceof Error ? err.message : 'Failed to close table',
                  variant: 'error',
                });
              } finally {
                setPayingTableId(null);
              }
            },
          },
        ],
      );
    },
    [groups, payingTableId, refresh],
  );

  const renderItem = useCallback(
    ({ item }: { item: TableGroup }) => (
      <View style={{ marginBottom: Spacing.md }}>
        <TableCard
          tableId={item.tableId}
          tableLabel={item.tableLabel}
          orders={item.orders}
          onFinishPayment={onFinishPayment}
          isPaying={payingTableId === item.tableId}
        />
      </View>
    ),
    [onFinishPayment, payingTableId],
  );

  if (!hasLoaded) {
    return (
      <View style={{ gap: Spacing.md, paddingTop: Spacing.lg }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} height={220} radius={Radius.lg} />
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {error && !errorDismissed ? (
        <View
          style={[
            styles.errorBanner,
            { backgroundColor: palette.surface, borderColor: palette.danger },
          ]}
        >
          <View style={styles.errorHeader}>
            <Ionicons name="alert-circle" size={18} color={palette.danger} />
            <ThemedText
              variant="small"
              rounded
              color={palette.danger}
              style={{ fontWeight: '700', flex: 1 }}
            >
              {indexUrl ? 'Firestore index needed' : 'Couldn’t load orders'}
            </ThemedText>
            <Pressable onPress={() => setErrorDismissed(true)} hitSlop={10}>
              <Ionicons name="close" size={18} color={palette.textMuted} />
            </Pressable>
          </View>
          <ThemedText variant="micro" muted style={{ marginTop: 4 }}>
            {indexUrl
              ? 'A composite index needs to be created. Tap the button below — Firebase Console will pre-fill it.'
              : error}
          </ThemedText>
          {indexUrl ? (
            <View style={{ marginTop: Spacing.sm }}>
              <Button
                label="Create index in Firebase"
                variant="secondary"
                onPress={() => Linking.openURL(indexUrl)}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {groups.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceMuted }]}>
            <Ionicons name="restaurant-outline" size={28} color={palette.textMuted} />
          </View>
          <ThemedText variant="title" rounded>
            No open tables
          </ThemedText>
          <ThemedText variant="small" muted align="center">
            New orders will appear here when you return to this tab.
          </ThemedText>
        </View>
      ) : (
        <FlashList
          data={groups}
          keyExtractor={(g) => g.tableId}
          renderItem={renderItem}
          // Generous bottom padding so the last card's button never sits flush
          // against the home indicator when the list is fully scrolled.
          contentContainerStyle={{
            paddingTop: Spacing.lg,
            paddingBottom: Spacing.xxxl + Spacing.lg,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onPullToRefresh}
              tintColor={palette.textMuted}
            />
          }
        />
      )}

      <Toast
        visible={!!toast}
        message={toast?.message ?? ''}
        variant={toast?.variant ?? 'error'}
        onDismiss={() => setToast(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyWrap: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
});
