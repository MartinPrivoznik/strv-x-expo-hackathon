import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import { type Order, orderTotalCzk } from '@/lib/firestore';
import { formatCzk } from '@/lib/pricing';

type Props = {
  tableId: string;
  tableLabel: string;
  /** All unpaid orders for this table — total is computed from the full set. */
  orders: Order[];
  onFinishPayment: (tableId: string) => void;
  isPaying: boolean;
};

function summarizeOrder(order: Order): string {
  const parts: string[] = [];
  if (order.shisha) {
    const ingredients = Object.keys(order.shisha.ingredients).length;
    parts.push(
      `${ingredients > 1 ? `${ingredients} flavors` : '1 flavor'} · heat ${order.shisha.strength}`,
    );
  }
  if (order.tea) {
    parts.push(`${order.tea.teaName} · ${order.tea.temperatureC}°C`);
  }
  return parts.join(' / ');
}

function orderTitle(order: Order): string {
  if (order.shisha && order.tea) return 'Shisha + Tea';
  if (order.shisha) return 'Shisha';
  if (order.tea) return order.tea.teaName;
  return 'Order';
}

function orderIcon(order: Order): 'flame-outline' | 'leaf-outline' | 'sparkles-outline' {
  if (order.shisha && order.tea) return 'sparkles-outline';
  if (order.shisha) return 'flame-outline';
  return 'leaf-outline';
}

function formatRelative(ms: number): string {
  const diff = Math.max(0, Date.now() - ms);
  const min = Math.round(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  const remMin = min % 60;
  return remMin ? `${hr}h ${remMin}m` : `${hr}h`;
}

export const TableCard = memo(function TableCard({
  tableId,
  tableLabel,
  orders,
  onFinishPayment,
  isPaying,
}: Props) {
  const palette = useThemePalette();
  const router = useRouter();

  // Total covers every unpaid order at this table — paying the tab settles all
  // of them. The list below renders every order (pending, preparing, done) so
  // staff can see the full open balance at a glance.
  const total = useMemo(
    () => orders.reduce((sum, o) => sum + orderTotalCzk(o), 0),
    [orders],
  );

  const orderCount = orders.length;

  const oldest = useMemo(
    () =>
      orders.reduce(
        (acc, o) => Math.min(acc, o.createdAt.toMillis ? o.createdAt.toMillis() : Date.now()),
        Date.now(),
      ),
    [orders],
  );

  const openFor = formatRelative(oldest);

  return (
    <View
      style={[
        styles.card,
        Shadow.sm,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      {/* Header — table name, open-for, total */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
            {tableLabel}
          </ThemedText>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={12} color={palette.textMuted} />
            <ThemedText variant="micro" muted>
              Open {openFor} · {orderCount} {orderCount === 1 ? 'order' : 'orders'}
            </ThemedText>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <ThemedText variant="eyebrow" muted>
            Total
          </ThemedText>
          <ThemedText
            variant="title"
            rounded
            color={palette.accent}
            style={{ fontWeight: '700' }}
          >
            {formatCzk(total)}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: palette.border }]} />

      {/* Line items — every unpaid order is shown, with its current status. */}
      <View style={styles.items}>
        {orders.map((order, idx) => {
          const isLast = idx === orders.length - 1;
          return (
            <Pressable
              key={order.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push(`/(admin)/order/${order.id}` as never);
              }}
              android_ripple={{ color: 'rgba(0,0,0,0.04)' }}
              style={({ pressed }) => [
                styles.item,
                !isLast && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: palette.border,
                },
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <View style={[styles.itemIcon, { backgroundColor: palette.surfaceMuted }]}>
                <Ionicons name={orderIcon(order)} size={14} color={palette.text} />
              </View>
              <View style={styles.itemBody}>
                <View style={styles.itemTopRow}>
                  <ThemedText
                    variant="body"
                    rounded
                    style={{ fontWeight: '600', flex: 1 }}
                    numberOfLines={1}
                  >
                    {orderTitle(order)}
                  </ThemedText>
                  <ThemedText variant="body" rounded muted>
                    {formatCzk(orderTotalCzk(order))}
                  </ThemedText>
                </View>
                <View style={styles.itemBottomRow}>
                  <ThemedText
                    variant="micro"
                    muted
                    numberOfLines={1}
                    style={{ flex: 1 }}
                  >
                    {summarizeOrder(order)}
                  </ThemedText>
                  <StatusBadge status={order.status} />
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Button
        label={isPaying ? 'Closing tab…' : `Finish payment · ${formatCzk(total)}`}
        onPress={() => onFinishPayment(tableId)}
        disabled={isPaying || orderCount === 0}
        haptic={false}
        iconLeft={<Ionicons name="card-outline" size={18} color="#FFFFFF" />}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  items: {
    gap: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  itemIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  itemBody: {
    flex: 1,
    gap: 4,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});
