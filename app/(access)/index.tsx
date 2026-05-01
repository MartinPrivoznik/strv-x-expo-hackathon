import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AdminEntrySheet } from '@/components/access/admin-entry-sheet';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { getTableById } from '@/lib/firestore';
import { useTable } from '@/store/table-store';

const FRAME_SIZE = 280;
const CUTOUT_RADIUS = Radius.lg; // 20 — matches corner-bracket rounding
const DIM_COLOR = 'rgba(8, 8, 8, 0.62)';
// Mask flex split: top flex 1, middle FRAME_SIZE, bottom flex 1.2.
// Cutout vertical position is therefore (H - FRAME_SIZE) * 1 / 2.2 from top.
const TOP_FLEX_RATIO = 1 / 2.2;

export default function AccessScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: WIN_W, height: WIN_H } = useWindowDimensions();
  const { setTable } = useTable();
  const [permission, requestPermission] = useCameraPermissions();
  const [adminSheet, setAdminSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cameraReady = !!permission?.granted;
  const showRequestCta =
    permission && !permission.granted && permission.canAskAgain;
  const showSettingsCta = permission && !permission.granted && !permission.canAskAgain;

  // Cutout position in screen coordinates — the camera fills the screen, so
  // these coordinates align with the BarcodeScanningResult.bounds space.
  const cutout = useMemo(() => {
    const x = Math.round((WIN_W - FRAME_SIZE) / 2);
    const y = Math.round((WIN_H - FRAME_SIZE) * TOP_FLEX_RATIO);
    return { x, y, width: FRAME_SIZE, height: FRAME_SIZE };
  }, [WIN_W, WIN_H]);

  const maskPath = useMemo(
    () =>
      `M0 0 H${WIN_W} V${WIN_H} H0 Z ` +
      roundedRectPath(cutout.x, cutout.y, cutout.width, cutout.height, CUTOUT_RADIUS),
    [WIN_W, WIN_H, cutout],
  );

  // Auto-request permission once on mount when undetermined.
  const askedRef = useRef(false);
  useEffect(() => {
    if (!permission || askedRef.current) return;
    if (permission.status === 'undetermined' && permission.canAskAgain) {
      askedRef.current = true;
      requestPermission();
    }
  }, [permission, requestPermission]);

  // Lock to prevent double-firing while resolving a scan.
  const handlingRef = useRef(false);

  const sweep = useSharedValue(0);
  useEffect(() => {
    if (!cameraReady) {
      sweep.value = 0;
      return;
    }
    sweep.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );
  }, [cameraReady, sweep]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sweep.value * (FRAME_SIZE - 28) }],
    opacity: 0.4 + sweep.value * 0.5,
  }));

  const resolveTable = useCallback(
    async (rawValue: string) => {
      if (handlingRef.current || busy) return;
      const tableId = parseTableIdFromQr(rawValue);
      if (!tableId) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError('That QR code is not a tearoom table.');
        return;
      }

      handlingRef.current = true;
      setBusy(true);
      setError(null);
      try {
        const table = await getTableById(tableId);
        if (!table) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setError(`Table "${tableId}" not found. Has the seed script been run?`);
          return;
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setTable(table.id, table.label);
        router.replace('/(access)/home');
      } catch (e) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError(e instanceof Error ? e.message : 'Failed to verify the table.');
      } finally {
        setBusy(false);
        setTimeout(() => {
          handlingRef.current = false;
        }, 800);
      }
    },
    [busy, router, setTable],
  );

  const handleBarcodeScanned = useCallback(
    (result: BarcodeScanningResult) => {
      if (handlingRef.current || busy) return;
      const center = getResultCenter(result);
      // If we have positional info and it's outside the cutout, ignore silently.
      if (center && !isPointInRect(center, cutout)) return;
      resolveTable(result.data);
    },
    [busy, cutout, resolveTable],
  );

  const handleManualEntry = useCallback(() => {
    if (Platform.OS === 'ios' && typeof Alert.prompt === 'function') {
      Alert.prompt(
        'Enter table number',
        'For testing without a printed QR code.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: (value?: string) => {
              if (value) resolveTable(value);
            },
          },
        ],
        'plain-text',
        '',
        'numeric',
      );
    } else {
      resolveTable('table-7');
    }
  }, [resolveTable]);

  const handleAdmin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdminSheet(true);
  };

  const openSettings = () => Linking.openSettings().catch(() => undefined);

  return (
    <View style={styles.root}>
      <StatusBar style="light" animated />

      {/* Camera fills the entire screen */}
      {cameraReady ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarcodeScanned}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.cameraPlaceholder]} />
      )}

      {/* Dim mask with rounded cutout — single SVG path with even-odd fill */}
      <Svg
        width={WIN_W}
        height={WIN_H}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Path d={maskPath} fill={DIM_COLOR} fillRule="evenodd" />
      </Svg>

      {/* Cutout decorations — corner brackets, scan line / placeholder icon */}
      <View
        pointerEvents="none"
        style={[
          styles.decorations,
          {
            top: cutout.y,
            left: cutout.x,
            width: FRAME_SIZE,
            height: FRAME_SIZE,
          },
        ]}
      >
        <View style={[styles.corner, styles.tl, { borderColor: palette.primary }]} />
        <View style={[styles.corner, styles.tr, { borderColor: palette.primary }]} />
        <View style={[styles.corner, styles.bl, { borderColor: palette.primary }]} />
        <View style={[styles.corner, styles.br, { borderColor: palette.primary }]} />
        {cameraReady ? (
          <Animated.View
            style={[
              styles.scanLine,
              { backgroundColor: palette.primary },
              scanLineStyle,
            ]}
          />
        ) : (
          <View style={styles.placeholderIcon}>
            <Ionicons
              name={showSettingsCta ? 'lock-closed-outline' : 'qr-code-outline'}
              size={64}
              color="rgba(255,255,255,0.55)"
            />
          </View>
        )}
      </View>

      {/* Top overlay — brand */}
      <View
        style={[styles.topOverlay, { paddingTop: insets.top + Spacing.lg }]}
        pointerEvents="box-none"
      >
        <Image
          source={require('@/assets/images/klubcajovna.png')}
          style={styles.logoOnCamera}
          resizeMode="contain"
        />
        <ThemedText
          variant="display"
          serif
          align="center"
          style={[styles.brand, { color: '#fff', fontWeight: '700' }]}
        >
          Klub Čajovna
        </ThemedText>
        <ThemedText
          variant="small"
          align="center"
          style={[styles.tagline, { color: 'rgba(255,255,255,0.7)' }]}
        >
          Čaj · Vodní dýmka · Klid
        </ThemedText>
      </View>

      {/* Bottom overlay — instructions + actions */}
      <View
        style={[
          styles.bottomOverlay,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.instructions}>
          <ThemedText
            variant="subtitle"
            rounded
            align="center"
            style={[styles.instructionsTitle, { color: '#fff' }]}
          >
            {busy
              ? 'Verifying your table…'
              : cameraReady
                ? 'Scan the QR code on your table'
                : showSettingsCta
                  ? 'Camera access is off'
                  : 'Allow camera to scan'}
          </ThemedText>
          <ThemedText
            variant="small"
            align="center"
            style={[styles.instructionsBody, { color: 'rgba(255,255,255,0.72)' }]}
          >
            {cameraReady
              ? 'Hold the code inside the frame.'
              : showSettingsCta
                ? 'Enable it in Settings to scan your table code.'
                : 'We use the camera only to read your table’s QR code.'}
          </ThemedText>
        </View>

        {showRequestCta ? (
          <Button
            label="Allow camera"
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              await requestPermission();
            }}
            iconLeft={<Ionicons name="camera" size={18} color={palette.background} />}
            style={styles.primaryAction}
          />
        ) : null}

        {showSettingsCta ? (
          <Button
            label="Open Settings"
            onPress={openSettings}
            iconLeft={<Ionicons name="settings-outline" size={18} color={palette.background} />}
            style={styles.primaryAction}
          />
        ) : null}

        <View style={styles.footerRow}>
          <Pressable onPress={handleManualEntry} hitSlop={12} style={styles.footerLink}>
            <Ionicons name="keypad-outline" size={14} color="rgba(255,255,255,0.75)" />
            <ThemedText variant="small" style={styles.footerText}>
              Enter manually
            </ThemedText>
          </Pressable>
          <View style={styles.dotSeparator} />
          <Pressable onPress={handleAdmin} hitSlop={12} style={styles.footerLink}>
            <Ionicons name="information-circle-outline" size={14} color="rgba(255,255,255,0.75)" />
            <ThemedText variant="small" style={styles.footerText}>
              Staff
            </ThemedText>
          </Pressable>
        </View>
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
    </View>
  );
}

/**
 * Build an SVG path for a rounded rectangle.
 */
function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  return (
    `M${x + rr} ${y} ` +
    `H${x + w - rr} ` +
    `Q${x + w} ${y} ${x + w} ${y + rr} ` +
    `V${y + h - rr} ` +
    `Q${x + w} ${y + h} ${x + w - rr} ${y + h} ` +
    `H${x + rr} ` +
    `Q${x} ${y + h} ${x} ${y + h - rr} ` +
    `V${y + rr} ` +
    `Q${x} ${y} ${x + rr} ${y} ` +
    `Z`
  );
}

/**
 * Compute a center point for a barcode scan result. Falls back from `bounds`
 * to `cornerPoints` (Android sometimes returns empty bounds), and returns null
 * if neither is usable.
 */
function getResultCenter(
  result: BarcodeScanningResult,
): { x: number; y: number } | null {
  const { bounds, cornerPoints } = result;
  if (bounds && bounds.size.width > 0 && bounds.size.height > 0) {
    return {
      x: bounds.origin.x + bounds.size.width / 2,
      y: bounds.origin.y + bounds.size.height / 2,
    };
  }
  if (cornerPoints && cornerPoints.length > 0) {
    const sum = cornerPoints.reduce(
      (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
      { x: 0, y: 0 },
    );
    return { x: sum.x / cornerPoints.length, y: sum.y / cornerPoints.length };
  }
  return null;
}

function isPointInRect(
  point: { x: number; y: number },
  rect: { x: number; y: number; width: number; height: number },
): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

/**
 * Accept several QR payload shapes:
 *   - Bare numbers: "7", "12"        → "table-7", "table-12"
 *   - Bare IDs:    "table-7"         → "table-7"
 *   - JSON:        {"tableId":"7"}   → "table-7"
 *   - URLs:        tearoom://table/7 → "table-7"
 */
function parseTableIdFromQr(raw: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && 'tableId' in parsed) {
      return normalizeTableId(String((parsed as { tableId: unknown }).tableId));
    }
  } catch {
    // not JSON, continue
  }

  const urlMatch = trimmed.match(/table[/=]?([A-Za-z0-9-]+)/i);
  if (urlMatch) return normalizeTableId(urlMatch[1]);

  return normalizeTableId(trimmed);
}

function normalizeTableId(value: string): string | null {
  const cleaned = value.trim();
  if (!cleaned) return null;
  if (/^table-[A-Za-z0-9]+$/i.test(cleaned)) return cleaned.toLowerCase();
  if (/^\d+$/.test(cleaned)) return `table-${cleaned}`;
  if (/^[A-Za-z0-9-]+$/.test(cleaned)) return cleaned.toLowerCase();
  return null;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraPlaceholder: {
    backgroundColor: '#0B0B0C',
  },

  // Cutout decorations — positioned absolutely at the cutout's screen rect
  decorations: {
    position: 'absolute',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
  },
  tl: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: CUTOUT_RADIUS,
  },
  tr: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: CUTOUT_RADIUS,
  },
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: CUTOUT_RADIUS,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: CUTOUT_RADIUS,
  },
  scanLine: {
    position: 'absolute',
    top: 14,
    left: 18,
    right: 18,
    height: 2,
    borderRadius: 2,
    shadowColor: '#fff',
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  placeholderIcon: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Top overlay
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  eyebrow: {
    letterSpacing: 1.6,
  },
  logoOnCamera: {
    width: 80,
    height: 80,
    marginBottom: Spacing.xs,
    tintColor: '#fff',
  },
  brand: {
    marginTop: Spacing.xs,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowRadius: 8,
  },
  tagline: {
    marginTop: Spacing.xs,
    letterSpacing: 1,
  },

  // Bottom overlay
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    alignItems: 'stretch',
    gap: Spacing.lg,
  },
  instructions: {
    alignItems: 'center',
    gap: 4,
  },
  instructionsTitle: {
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowRadius: 6,
  },
  instructionsBody: {
    maxWidth: 320,
    lineHeight: 18,
  },
  primaryAction: {
    alignSelf: 'stretch',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  footerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  footerText: {
    color: 'rgba(255,255,255,0.85)',
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});
