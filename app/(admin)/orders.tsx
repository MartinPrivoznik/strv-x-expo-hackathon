import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { FilterTabs } from '@/components/admin/filter-tabs';
import { OrderRow } from '@/components/admin/order-row';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useAdminPushRegistration } from '@/hooks/use-notifications';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { useOrders } from '@/hooks/use-orders';
import { signOutAdmin } from '@/lib/auth';
import { type Order, type OrdersFilter, type Table, tablesCollection } from '@/lib/firestore';
import { unregisterAdminPushToken } from '@/lib/notifications';
import { getDocs } from 'firebase/firestore';

export default function AdminOrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [filter, setFilter] = useState<OrdersFilter>('all');
  const [tableMap, setTableMap] = useState<Record<string, string>>({});
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useAdminPushRegistration();
  const { orders, loading, error } = useOrders(filter);

  // Hydrate table label cache once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDocs(tablesCollection());
        if (cancelled) return;
        const next: Record<string, string> = {};
        snap.forEach((doc) => {
          const t = doc.data() as Table;
          next[t.id] = t.label;
        });
        setTableMap(next);
      } catch {
        // silent — fall back to raw tableId
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onRowPress = useCallback(
    (order: Order) => {
      haptics.light();
      router.push(`/(admin)/order/${order.id}`);
    },
    [router],
  );

  const onLogout = useCallback(async () => {
    if (!user) return;
    haptics.light();
    try {
      await unregisterAdminPushToken(user.uid);
      await signOutAdmin();
    } catch (err) {
      setLogoutError(err instanceof Error ? err.message : 'Failed to sign out');
    }
  }, [user]);

  const renderItem = useCallback(
    ({ item }: { item: Order }) => (
      <View style={{ marginBottom: Spacing.md }}>
        <OrderRow order={item} tableLabel={tableMap[item.tableId]} onPress={onRowPress} />
      </View>
    ),
    [tableMap, onRowPress],
  );

  const empty = useMemo(() => {
    if (loading) {
      return (
        <View style={{ gap: Spacing.md }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={104} radius={Radius.lg} />
          ))}
        </View>
      );
    }
    return (
      <View style={styles.emptyWrap}>
        <ThemedText style={styles.emptyTitle}>No orders</ThemedText>
        <ThemedText style={[styles.emptyBody, { color: palette.textMuted }]}>
          {filter === 'all'
            ? 'Orders will appear here in real time as customers place them.'
            : `No orders with status “${filter}”.`}
        </ThemedText>
      </View>
    );
  }, [loading, filter, palette.textMuted]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <ThemedText style={[styles.eyebrow, { color: palette.textMuted }]}>
            Live orders
          </ThemedText>
          <ThemedText style={styles.title}>Tearoom · Bar</ThemedText>
        </View>
        <Pressable
          onPress={onLogout}
          hitSlop={12}
          android_ripple={{ color: 'rgba(0,0,0,0.06)', borderless: true, radius: 24 }}
          style={[styles.logoutBtn, { borderColor: palette.border }]}
          accessibilityLabel="Sign out"
        >
          <ThemedText style={styles.logoutText}>Sign out</ThemedText>
        </Pressable>
      </View>

      <FilterTabs value={filter} onChange={setFilter} />

      <View style={styles.listWrap}>
        {orders.length === 0 ? (
          <View style={{ paddingTop: Spacing.xl }}>{empty}</View>
        ) : (
          <FlashList
            data={orders}
            keyExtractor={(o) => o.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingTop: Spacing.lg, paddingBottom: Spacing.xxl }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {loading && orders.length > 0 ? (
        <View style={styles.refreshing}>
          <ActivityIndicator color={palette.primary} />
        </View>
      ) : null}

      <Toast
        visible={!!error}
        message={error ?? ''}
        variant="error"
        onDismiss={() => undefined}
        durationMs={0}
      />
      <Toast
        visible={!!logoutError}
        message={logoutError ?? ''}
        variant="error"
        onDismiss={() => setLogoutError(null)}
      />

      {/* Test-only: bell icon to indicate live */}
      <View style={styles.liveIndicator} pointerEvents="none">
        <IconSymbol name="bell.fill" size={14} color={palette.primary} />
        <ThemedText style={[styles.liveText, { color: palette.primary }]}>
          Live
        </ThemedText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
  },
  logoutBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listWrap: {
    flex: 1,
    marginTop: Spacing.md,
  },
  emptyWrap: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxl,
  },
  emptyTitle: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
  },
  emptyBody: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  refreshing: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
  },
  liveIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  liveText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
