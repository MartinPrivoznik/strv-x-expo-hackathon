import { CameraView, useCameraPermissions } from 'expo-camera';
import { Redirect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminEntrySheet } from '@/components/access/admin-entry-sheet';
import { ScanOverlay } from '@/components/access/scan-overlay';
import { PermissionPrompt } from '@/components/notifications/permission-prompt';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { getTableById } from '@/lib/firestore';
import { useTableStore } from '@/store/table-store';

type ParsedQr = { tableId: string };

function parseQr(payload: string): ParsedQr | null {
  try {
    const json = JSON.parse(payload);
    if (typeof json?.tableId === 'string' && json.tableId.length > 0) {
      return { tableId: json.tableId };
    }
  } catch {
    // not JSON — accept raw table id as fallback for printed plain-text codes
    if (/^table-[\w-]+$/.test(payload)) return { tableId: payload };
  }
  return null;
}

export default function ScanScreen() {
  const tableId = useTableStore((s) => s.tableId);
  const setTable = useTableStore((s) => s.setTable);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [permission, requestPermission] = useCameraPermissions();
  const [adminSheet, setAdminSheet] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lockRef = useRef(false);

  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const triggerShake = useCallback(() => {
    shake.value = withSequence(
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(-6, { duration: 60 }),
      withTiming(6, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
  }, [shake]);

  const handleTable = useCallback(
    async (rawTableId: string) => {
      if (lockRef.current) return;
      lockRef.current = true;
      setBusy(true);
      try {
        const table = await getTableById(rawTableId);
        if (!table) {
          haptics.error();
          triggerShake();
          setErrorMsg(`Unknown table "${rawTableId}".`);
          lockRef.current = false;
          return;
        }
        haptics.success();
        setTable(table.id, table.label);
        router.replace('/(access)/home');
      } catch (err) {
        haptics.error();
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load table.');
        lockRef.current = false;
      } finally {
        setBusy(false);
      }
    },
    [router, setTable, triggerShake],
  );

  const onBarcode = useCallback(
    ({ data }: { data: string }) => {
      const parsed = parseQr(data);
      if (!parsed) {
        if (lockRef.current) return;
        lockRef.current = true;
        haptics.error();
        triggerShake();
        setErrorMsg('That QR code is not a valid table code.');
        // unlock soon to allow another scan
        setTimeout(() => {
          lockRef.current = false;
        }, 1200);
        return;
      }
      handleTable(parsed.tableId);
    },
    [handleTable, triggerShake],
  );

  if (tableId) return <Redirect href="/(access)/home" />;

  if (!permission) {
    return <View style={[styles.full, { backgroundColor: palette.background }]} />;
  }

  if (!permission.granted) {
    return (
      <PermissionPrompt
        title="Camera access needed"
        body="We use the camera to scan the QR code on your table. You can grant access here, or open Settings if you previously denied it."
        cta={permission.canAskAgain ? 'Allow camera' : 'Open Settings'}
        onRetry={permission.canAskAgain ? () => void requestPermission() : undefined}
      />
    );
  }

  return (
    <View style={styles.full}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={busy ? undefined : onBarcode}
      />
      <Animated.View style={[StyleSheet.absoluteFill, shakeStyle]}>
        <ScanOverlay />
      </Animated.View>

      {/* Center prompt */}
      <View pointerEvents="none" style={[styles.prompt, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.title}>Scan the QR code on your table</Text>
        <Text style={styles.subtitle}>
          {busy ? 'Loading table…' : 'Hold steady — we’ll do the rest.'}
        </Text>
      </View>

      {/* Long-press fallback */}
      <Pressable
        onLongPress={() => {
          haptics.light();
          setManualOpen(true);
        }}
        style={styles.longPressArea}
        accessibilityLabel="Long press for manual entry"
      />

      {/* Admin info button */}
      <Pressable
        onPress={() => {
          haptics.light();
          setAdminSheet(true);
        }}
        accessibilityLabel="Staff options"
        style={[
          styles.adminButton,
          { bottom: insets.bottom + Spacing.lg, backgroundColor: 'rgba(255,255,255,0.85)' },
        ]}
        hitSlop={12}
      >
        <IconSymbol name="info.circle" size={26} color={palette.text} />
      </Pressable>

      <AdminEntrySheet
        visible={adminSheet}
        onClose={() => setAdminSheet(false)}
        onAdminLogin={() => router.push('/(admin)/login' as never)}
      />

      <Modal
        transparent
        animationType="fade"
        visible={manualOpen}
        onRequestClose={() => setManualOpen(false)}
        statusBarTranslucent
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setManualOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Enter table id
            </Text>
            <Text style={[styles.modalHint, { color: palette.textMuted }]}>
              For testing only. Example: <Text style={{ fontWeight: '700' }}>table-1</Text>
            </Text>
            <TextInput
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              value={manualInput}
              onChangeText={setManualInput}
              placeholder="table-1"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  color: palette.text,
                  backgroundColor: palette.surfaceMuted,
                  borderColor: palette.border,
                },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Button
                label="Cancel"
                variant="ghost"
                onPress={() => setManualOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                label="Continue"
                onPress={() => {
                  const id = manualInput.trim();
                  if (!id) return;
                  setManualOpen(false);
                  setManualInput('');
                  handleTable(id);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Toast
        visible={!!errorMsg}
        message={errorMsg ?? ''}
        variant="error"
        onDismiss={() => setErrorMsg(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: '#000' },
  prompt: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: '#fff',
    fontFamily: Fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: Fonts.sans,
    fontSize: 14,
    textAlign: 'center',
  },
  longPressArea: {
    position: 'absolute',
    top: '20%',
    left: '15%',
    right: '15%',
    bottom: '20%',
  },
  adminButton: {
    position: 'absolute',
    right: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  modalHint: { fontSize: 13 },
  input: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
    fontFamily: Fonts.mono,
  },
});
