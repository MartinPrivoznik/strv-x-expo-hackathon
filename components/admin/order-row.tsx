import { Ionicons } from '@expo/vector-icons';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/ui/badge';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { type Order, orderTotalCzk } from '@/lib/firestore';
import { formatCzk } from '@/lib/pricing';

type OrderRowProps = {
  order: Order;
  tableLabel?: string;
  onPress: (order: Order) => void;
};

function formatRelative(ms: number): string {
  const diff = Math.max(0, Date.now() - ms);
  const sec = Math.round(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  return `${day}d ago`;
}

export const OrderRow = memo(function OrderRow({
  order,
  tableLabel,
  onPress,
}: OrderRowProps) {
  const palette = useThemePalette();

  const summary = useMemo(() => {
    const parts: string[] = [];
    if (order.shisha) {
      const ingredients = Object.entries(order.shisha.ingredients)
        .map(([k, v]) => `${k} ${v}%`)
        .join(' · ');
      parts.push(`Shisha: ${ingredients} · strength ${order.shisha.strength}`);
    }
    if (order.tea) {
      parts.push(
        `Tea: ${order.tea.teaName} · ${order.tea.teaware} · ${order.tea.temperatureC}°C`,
      );
    }
    return parts.join('  /  ');
  }, [order]);

  const ms = order.createdAt.toMillis ? order.createdAt.toMillis() : Date.now();

  const typeLabel = order.shisha && order.tea ? 'Shisha + Tea' : order.shisha ? 'Shisha' : order.tea ? 'Tea' : 'Order';
  const iconName: 'flame-outline' | 'leaf-outline' | 'sparkles-outline' =
    order.shisha && order.tea
      ? 'sparkles-outline'
      : order.shisha
        ? 'flame-outline'
        : 'leaf-outline';

  return (
    <Pressable
      onPress={() => onPress(order)}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <ThemedText variant="subtitle" rounded style={{ fontWeight: '600' }}>
            {tableLabel ?? order.tableId}
          </ThemedText>
          <View style={styles.metaRow}>
            <Ionicons name={iconName} size={14} color={palette.textMuted} />
            <ThemedText variant="micro" muted>
              {typeLabel} · {formatRelative(ms)}
            </ThemedText>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <StatusBadge status={order.status} />
          <ThemedText variant="small" rounded color={palette.accent} style={{ fontWeight: '700' }}>
            {formatCzk(orderTotalCzk(order))}
          </ThemedText>
        </View>
      </View>
      <ThemedText variant="small" muted numberOfLines={2}>
        {summary}
      </ThemedText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: {
    gap: 4,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
