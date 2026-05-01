import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { getDocs } from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';

import { FilterTabs } from '@/components/admin/filter-tabs';
import { OrderRow } from '@/components/admin/order-row';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useAdminPushRegistration } from '@/hooks/use-notifications';
import { useOrders } from '@/hooks/use-orders';
import { signOutAdmin } from '@/lib/auth';
import { type Order, type OrdersFilter, type Table, tablesCollection } from '@/lib/firestore';
import { unregisterAdminPushToken } from '@/lib/notifications';

export default function AdminOrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const palette = useThemePalette();

  const [filter, setFilter] = useState<OrdersFilter>('all');
  const [tableMap, setTableMap] = useState<Record<string, string>>({});
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [errorDismissed, setErrorDismissed] = useState(false);

  useAdminPushRegistration();
  const { orders, loading, error } = useOrders(filter);

  // Reset dismissal when error message changes (or filter changes)
  useEffect(() => {
    setErrorDismissed(false);
  }, [error, filter]);

  const indexUrl = useMemo(() => {
    if (!error) return null;
    const m = error.match(/https:\/\/console\.firebase\.google\.com\/[^\s)]+/);
    return m?.[0] ?? null;
  }, [error]);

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
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push(`/(admin)/order/${order.id}` as never);
    },
    [router],
  );

  const onLogout = useCallback(async () => {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
        <ThemedText variant="title" rounded>
          No orders
        </ThemedText>
        <ThemedText variant="small" muted align="center">
          {filter === 'all'
            ? 'Orders will appear here in real time as customers place them.'
            : `No orders with status "${filter}".`}
        </ThemedText>
      </View>
    );
  }, [loading, filter]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <ThemedText variant="eyebrow" muted>
            Live orders
          </ThemedText>
          <ThemedText variant="title" rounded style={{ marginTop: 2 }}>
            Tearoom · Bar
          </ThemedText>
        </View>
        <Pressable
          onPress={onLogout}
          hitSlop={12}
          android_ripple={{ color: 'rgba(0,0,0,0.06)', borderless: true, radius: 24 }}
          style={[styles.logoutBtn, { borderColor: palette.border }]}
          accessibilityLabel="Sign out"
        >
          <ThemedText variant="small" rounded>
            Sign out
          </ThemedText>
        </Pressable>
      </View>

      <FilterTabs value={filter} onChange={setFilter} />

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
        visible={!!logoutError}
        message={logoutError ?? ''}
        variant="error"
        onDismiss={() => setLogoutError(null)}
      />

      <View style={[styles.liveIndicator, { backgroundColor: palette.surface }]} pointerEvents="none">
        <Ionicons name="radio-outline" size={14} color={palette.accent} />
        <ThemedText variant="micro" color={palette.accent} style={styles.liveText}>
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
  logoutBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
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
  refreshing: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
  },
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
  },
  liveText: {
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
