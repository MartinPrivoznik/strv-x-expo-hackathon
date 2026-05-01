import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/text';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import { useOrders } from '@/hooks/use-orders';
import { type Order } from '@/lib/firestore';

type Props = {
  tableLabels: Record<string, string>;
};

export function LiveView({ tableLabels }: Props) {
  const palette = useThemePalette();
  const { orders: pendingRaw, loading: pendingLoading } = useOrders('pending');
  const { orders: preparingRaw, loading: preparingLoading } = useOrders('preparing');

  // Oldest pending floats to the top — that's what the bartender should grab first.
  const pending = useMemo(
    () =>
      [...pendingRaw].sort((a, b) => {
        const aMs = a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return aMs - bMs;
      }),
    [pendingRaw],
  );
  const preparing = useMemo(
    () =>
      [...preparingRaw].sort((a, b) => {
        const aMs = a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return aMs - bMs;
      }),
    [preparingRaw],
  );

  if (pendingLoading && preparingLoading && pending.length === 0 && preparing.length === 0) {
    return (
      <View style={{ gap: Spacing.lg, paddingTop: Spacing.lg }}>
        <Skeleton height={200} radius={Radius.lg} />
        <Skeleton height={200} radius={Radius.lg} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <LiveCard
        title="Pending"
        subtitle="Awaiting prep"
        emptyCopy="No incoming orders. The bar is clear."
        emptyIcon="hourglass-outline"
        accent={palette.gold}
        flashColor={palette.gold}
        orders={pending}
        tableLabels={tableLabels}
      />
      <LiveCard
        title="Preparing"
        subtitle="In the bar now"
        emptyCopy="Nothing being prepared right now."
        emptyIcon="flame-outline"
        accent={palette.accent}
        flashColor={palette.accent}
        orders={preparing}
        tableLabels={tableLabels}
      />
    </ScrollView>
  );
}

type LiveCardProps = {
  title: string;
  subtitle: string;
  emptyCopy: string;
  emptyIcon: 'hourglass-outline' | 'flame-outline';
  accent: string;
  flashColor: string;
  orders: Order[];
  tableLabels: Record<string, string>;
};

function LiveCard({
  title,
  subtitle,
  emptyCopy,
  emptyIcon,
  accent,
  flashColor,
  orders,
  tableLabels,
}: LiveCardProps) {
  const palette = useThemePalette();

  // Pulse the count badge when the count changes (excluding mount).
  const countScale = useSharedValue(1);
  useEffect(() => {
    countScale.value = withTiming(1.18, { duration: 140 }, () => {
      countScale.value = withTiming(1, { duration: 220 });
    });
  }, [orders.length, countScale]);

  const countStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countScale.value }],
  }));

  return (
    <View
      style={[
        styles.card,
        Shadow.sm,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.accentBar, { backgroundColor: accent }]} />
        <View style={{ flex: 1 }}>
          <ThemedText variant="eyebrow" muted>
            {subtitle}
          </ThemedText>
          <ThemedText
            variant="title"
            rounded
            style={{ marginTop: 2, fontWeight: '700' }}
          >
            {title}
          </ThemedText>
        </View>
        <Animated.View
          style={[
            styles.countBadge,
            { backgroundColor: accent + '22', borderColor: accent + '55' },
            countStyle,
          ]}
        >
          <ThemedText
            variant="body"
            rounded
            color={accent}
            style={{ fontWeight: '700' }}
          >
            {orders.length}
          </ThemedText>
        </Animated.View>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name={emptyIcon} size={20} color={palette.textMuted} />
          <ThemedText variant="small" muted style={{ flex: 1 }}>
            {emptyCopy}
          </ThemedText>
        </View>
      ) : (
        <Animated.View
          layout={LinearTransition.springify().damping(18).stiffness(180)}
          style={styles.rowList}
        >
          {orders.map((order) => (
            <LiveOrderRow
              key={order.id}
              order={order}
              tableLabel={tableLabels[order.tableId] ?? order.tableId}
              flashColor={flashColor}
            />
          ))}
        </Animated.View>
      )}
    </View>
  );
}

function LiveOrderRow({
  order,
  tableLabel,
  flashColor,
}: {
  order: Order;
  tableLabel: string;
  flashColor: string;
}) {
  const palette = useThemePalette();
  const router = useRouter();

  // 1 = freshly arrived, 0 = settled. Drives the highlight flash that fades
  // back to the normal surface color over ~1.6s.
  const highlight = useSharedValue(1);

  useEffect(() => {
    highlight.value = withTiming(0, { duration: 1600 });
  }, [highlight]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      highlight.value,
      [0, 1],
      [palette.surfaceMuted, flashColor + '55'],
    ),
    borderColor: interpolateColor(
      highlight.value,
      [0, 1],
      [palette.border, flashColor],
    ),
  }));

  const summary = useMemo(() => buildSummary(order), [order]);
  const ms = order.createdAt.toMillis ? order.createdAt.toMillis() : Date.now();

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(admin)/order/${order.id}` as never);
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(360).springify().damping(14)}
      exiting={FadeOut.duration(220)}
      layout={LinearTransition.springify().damping(18).stiffness(180)}
      style={[styles.row, animatedStyle]}
    >
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(0,0,0,0.04)' }}
        style={({ pressed }) => [
          styles.rowInner,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <View style={styles.rowTop}>
          <ThemedText variant="body" rounded style={{ fontWeight: '700' }}>
            {tableLabel}
          </ThemedText>
          <ThemedText variant="micro" muted>
            {formatRelative(ms)}
          </ThemedText>
        </View>
        <ThemedText variant="small" muted numberOfLines={2}>
          {summary}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

function buildSummary(order: Order): string {
  const parts: string[] = [];
  if (order.shisha) {
    const ingredients = Object.entries(order.shisha.ingredients)
      .map(([k, v]) => `${k} ${v}%`)
      .join(' · ');
    parts.push(`Shisha · ${ingredients} · heat ${order.shisha.strength}`);
  }
  if (order.tea) {
    parts.push(`${order.tea.teaName} · ${order.tea.temperatureC}°C`);
  }
  return parts.join('  /  ');
}

function formatRelative(ms: number): string {
  const diff = Math.max(0, Date.now() - ms);
  const sec = Math.round(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.round(min / 60);
  return `${hr}h`;
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  accentBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  countBadge: {
    minWidth: 36,
    height: 36,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  emptyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  rowList: {
    gap: Spacing.sm,
  },
  row: {
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowInner: {
    padding: Spacing.md,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
