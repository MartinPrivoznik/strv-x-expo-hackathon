import * as Haptics from 'expo-haptics';
import { getDocs } from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { AdminTabs, type AdminTab } from '@/components/admin/admin-tabs';
import { DoneView } from '@/components/admin/done-view';
import { LiveView } from '@/components/admin/live-view';
import { TablesView } from '@/components/admin/tables-view';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useAdminPushRegistration } from '@/hooks/use-notifications';
import { signOutAdmin } from '@/lib/auth';
import { type Table, tablesCollection } from '@/lib/firestore';
import { unregisterAdminPushToken } from '@/lib/notifications';

const TAB_KEYS: AdminTab[] = ['tables', 'live', 'done'];

export default function AdminOrdersScreen() {
  const { user } = useAuth();
  const palette = useThemePalette();
  const { width } = useWindowDimensions();

  const scrollRef = useRef<Animated.ScrollView>(null);
  // Drives the AdminTabs indicator. Updated every frame from the scroll handler.
  const progress = useSharedValue(0);
  const [tab, setTab] = useState<AdminTab>('tables');
  const [tableMap, setTableMap] = useState<Record<string, string>>({});
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useAdminPushRegistration();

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

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      progress.value = width > 0 ? e.contentOffset.x / width : 0;
    },
    onMomentumEnd: (e) => {
      const idx = Math.round(e.contentOffset.x / Math.max(width, 1));
      runOnJS(setTab)(TAB_KEYS[idx] ?? 'tables');
    },
  });

  const onTabChange = useCallback(
    (next: AdminTab) => {
      const idx = TAB_KEYS.indexOf(next);
      if (idx < 0) return;
      scrollRef.current?.scrollTo({ x: idx * width, animated: true });
      setTab(next);
    },
    [width],
  );

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <View style={styles.headerRow}>
          <View>
            <ThemedText variant="eyebrow" muted>
              {tab === 'tables'
                ? 'Open tabs'
                : tab === 'live'
                  ? 'Active orders'
                  : 'Settled tabs'}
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

        <View style={styles.tabsWrap}>
          <AdminTabs value={tab} onChange={onTabChange} progress={progress} />
        </View>
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        decelerationRate="fast"
        style={styles.pager}
      >
        <View style={[styles.page, { width }]}>
          <TablesView tableLabels={tableMap} isActive={tab === 'tables'} />
        </View>
        <View style={[styles.page, { width }]}>
          <LiveView tableLabels={tableMap} />
        </View>
        <View style={[styles.page, { width }]}>
          <DoneView tableLabels={tableMap} />
        </View>
      </Animated.ScrollView>

      <Toast
        visible={!!logoutError}
        message={logoutError ?? ''}
        variant="error"
        onDismiss={() => setLogoutError(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Header / tabs sit in their own padded container so the pager below can
  // span edge-to-edge and the swipe gesture works from anywhere on screen.
  headerWrap: {
    paddingHorizontal: Spacing.xl,
  },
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
  tabsWrap: {
    paddingBottom: Spacing.md,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
    // Pages add their own horizontal padding back so the visible content lines
    // up with the header and tabs.
    paddingHorizontal: Spacing.xl,
  },
});
