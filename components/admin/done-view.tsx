import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { OrderRow } from '@/components/admin/order-row';
import { useThemePalette } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrders } from '@/hooks/use-orders';
import { type Order, orderTotalCzk } from '@/lib/firestore';
import { formatCzk } from '@/lib/pricing';

type Props = {
  tableLabels: Record<string, string>;
};

export function DoneView({ tableLabels }: Props) {
  const palette = useThemePalette();
  const router = useRouter();
  const { orders, loading } = useOrders('paid');

  const total = useMemo(
    () => orders.reduce((sum, o) => sum + orderTotalCzk(o), 0),
    [orders],
  );

  const onRowPress = useCallback(
    (order: Order) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push(`/(admin)/order/${order.id}` as never);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Order }) => (
      <View style={{ marginBottom: Spacing.md }}>
        <OrderRow order={item} tableLabel={tableLabels[item.tableId]} onPress={onRowPress} />
      </View>
    ),
    [tableLabels, onRowPress],
  );

  if (loading && orders.length === 0) {
    return (
      <View style={{ gap: Spacing.md, paddingTop: Spacing.lg }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height={104} radius={Radius.lg} />
        ))}
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceMuted }]}>
          <Ionicons name="checkmark-done-outline" size={28} color={palette.textMuted} />
        </View>
        <ThemedText variant="title" rounded>
          Nothing closed yet
        </ThemedText>
        <ThemedText variant="small" muted align="center">
          Orders move here once a table&apos;s tab is settled.
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View
        style={[
          styles.totalsCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View>
          <ThemedText variant="eyebrow" muted>
            Settled today
          </ThemedText>
          <ThemedText variant="micro" muted>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </ThemedText>
        </View>
        <ThemedText
          variant="title"
          rounded
          color={palette.accent}
          style={{ fontWeight: '700' }}
        >
          {formatCzk(total)}
        </ThemedText>
      </View>

      <FlashList
        data={orders}
        keyExtractor={(o) => o.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingTop: Spacing.md, paddingBottom: Spacing.xxxl }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  totalsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.lg,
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
