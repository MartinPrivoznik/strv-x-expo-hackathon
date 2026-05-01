import { Ionicons } from '@expo/vector-icons';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/ui/badge';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { type Order } from '@/lib/firestore';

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
    if (order.type === 'shisha') {
      const raw = order.payload.ingredients as unknown;
      let pairs: [string, number][] = [];
      if (Array.isArray(raw)) {
        const counts: Record<string, number> = {};
        for (const item of raw) {
          if (typeof item === 'string') counts[item] = (counts[item] ?? 0) + 10;
          else if (item && typeof item === 'object') {
            const obj = item as { id?: string; percent?: number };
            if (obj.id) counts[obj.id] = (counts[obj.id] ?? 0) + (obj.percent ?? 0);
          }
        }
        pairs = Object.entries(counts);
      } else if (raw && typeof raw === 'object') {
        pairs = Object.entries(raw as Record<string, number>);
      }
      const ingredients = pairs.map(([k, v]) => `${k} ${v}%`).join(' · ');
      return `${ingredients} · strength ${order.payload.strength}`;
    }
    return `${order.payload.teaName} · ${order.payload.teaware} · ${order.payload.temperatureC}°C`;
  }, [order]);

  const ms = order.createdAt.toMillis ? order.createdAt.toMillis() : Date.now();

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
            <Ionicons
              name={order.type === 'shisha' ? 'flame-outline' : 'leaf-outline'}
              size={14}
              color={palette.textMuted}
            />
            <ThemedText variant="micro" muted>
              {order.type === 'shisha' ? 'Shisha' : 'Tea'} · {formatRelative(ms)}
            </ThemedText>
          </View>
        </View>
        <StatusBadge status={order.status} />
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
