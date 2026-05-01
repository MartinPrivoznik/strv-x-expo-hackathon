import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { StatusBadge } from '@/components/ui/badge';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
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
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const summary = useMemo(() => {
    if (order.type === 'shisha') {
      const ingredients = Object.entries(order.payload.ingredients)
        .map(([k, v]) => `${k} ${v}%`)
        .join(' · ');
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
          <ThemedText style={styles.table}>{tableLabel ?? order.tableId}</ThemedText>
          <View style={styles.metaRow}>
            <IconSymbol
              name={order.type === 'shisha' ? 'flame' : 'leaf'}
              size={14}
              color={palette.textMuted}
            />
            <ThemedText style={[styles.metaText, { color: palette.textMuted }]}>
              {order.type === 'shisha' ? 'Shisha' : 'Tea'} · {formatRelative(ms)}
            </ThemedText>
          </View>
        </View>
        <StatusBadge status={order.status} />
      </View>
      <ThemedText
        style={[styles.summary, { color: palette.textMuted }]}
        numberOfLines={2}
      >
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
  table: {
    fontFamily: Fonts.serif,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    letterSpacing: 0.3,
  },
  summary: {
    fontSize: 13,
    lineHeight: 19,
  },
});
