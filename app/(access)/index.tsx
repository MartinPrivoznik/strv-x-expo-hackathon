import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AdminEntrySheet } from '@/components/access/admin-entry-sheet';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { getTableById } from '@/lib/firestore';
import { useTable } from '@/store/table-store';

export default function AccessScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { setTable } = useTable();
  const [adminSheet, setAdminSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const corner = useSharedValue(0);
  useEffect(() => {
    corner.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );
  }, [corner]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: corner.value * 200 }],
    opacity: 0.3 + corner.value * 0.5,
  }));

  const handleSimulateScan = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const table = await getTableById('table-7');
      if (!table) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError('Table not found in Firestore. Run the seed script.');
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTable(table.id, table.label);
      router.replace('/(access)/home');
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(e instanceof Error ? e.message : 'Failed to load table.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdmin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdminSheet(true);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <ThemedText variant="eyebrow" muted align="center">
          Welcome to
        </ThemedText>
        <ThemedText variant="display" rounded align="center" style={[styles.brand, { fontWeight: '700' }]}>
          Cha · Hà
        </ThemedText>
        <ThemedText variant="small" muted align="center" style={styles.tagline}>
          Tearoom & Shisha Lounge
        </ThemedText>
      </View>

      <View style={styles.scanArea}>
        <View style={[styles.frame, { borderColor: palette.border }]}>
          <View style={[styles.corner, styles.tl, { borderColor: palette.primary }]} />
          <View style={[styles.corner, styles.tr, { borderColor: palette.primary }]} />
          <View style={[styles.corner, styles.bl, { borderColor: palette.primary }]} />
          <View style={[styles.corner, styles.br, { borderColor: palette.primary }]} />
          <Animated.View
            style={[styles.scanLine, { backgroundColor: palette.primary }, scanLineStyle]}
          />
          <View style={styles.scanIcon}>
            <Ionicons name="qr-code-outline" size={56} color={palette.textMuted} />
          </View>
        </View>

        <View style={styles.scanCopy}>
          <ThemedText variant="subtitle" rounded align="center" style={{ fontWeight: '600' }}>
            Scan the QR code on your table
          </ThemedText>
          <ThemedText variant="small" muted align="center" style={{ marginTop: Spacing.xs }}>
            Each table has its own code so we can bring your order to the right place.
          </ThemedText>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          label={busy ? 'Loading…' : "I'm at a table"}
          onPress={handleSimulateScan}
          iconLeft={<Ionicons name="scan" size={18} color={palette.background} />}
        />
        <Pressable onPress={handleAdmin} style={styles.adminRow} hitSlop={12}>
          <Ionicons name="information-circle-outline" size={16} color={palette.textMuted} />
          <ThemedText variant="small" muted>
            Staff
          </ThemedText>
        </Pressable>
      </View>

      <AdminEntrySheet
        visible={adminSheet}
        onClose={() => setAdminSheet(false)}
        onAdminLogin={() => router.push('/(admin)/login' as never)}
      />

      <Toast
        visible={!!error}
        message={error ?? ''}
        variant="error"
        onDismiss={() => setError(null)}
      />
    </Screen>
  );
}

const FRAME_SIZE = 240;

const styles = StyleSheet.create({
  header: {
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  brand: { marginTop: Spacing.xs },
  tagline: { marginTop: Spacing.xs, letterSpacing: 1 },
  scanArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxl,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: 'red',
  },
  tl: { top: -1, left: -1, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: Radius.lg },
  tr: { top: -1, right: -1, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: Radius.lg },
  bl: { bottom: -1, left: -1, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: Radius.lg },
  br: { bottom: -1, right: -1, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: Radius.lg },
  scanLine: {
    position: 'absolute',
    top: 20,
    left: 24,
    right: 24,
    height: 2,
    borderRadius: 2,
  },
  scanIcon: { opacity: 0.5 },
  scanCopy: { paddingHorizontal: Spacing.xl, maxWidth: 360 },
  actions: {
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
    alignItems: 'center',
  },
  adminRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm,
  },
});
