import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlurModal } from '@/components/ui/blur-modal';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';

type AdminEntrySheetProps = {
  visible: boolean;
  onClose: () => void;
  onAdminLogin: () => void;
};

export function AdminEntrySheet({ visible, onClose, onAdminLogin }: AdminEntrySheetProps) {
  const palette = useThemePalette();
  const insets = useSafeAreaInsets();

  return (
    <BlurModal visible={visible} onClose={onClose} variant="sheet">
      <View
        style={[
          styles.body,
          { paddingBottom: insets.bottom + Spacing.lg },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: palette.border }]} />
        <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
          Staff access
        </ThemedText>
        <ThemedText variant="small" muted>
          Sign in to manage incoming orders.
        </ThemedText>
        <View style={styles.actions}>
          <Button
            label="Admin login"
            onPress={() => {
              onClose();
              onAdminLogin();
            }}
          />
          <Button label="Cancel" variant="ghost" onPress={onClose} />
        </View>
      </View>
    </BlurModal>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: Spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: Radius.pill,
    marginBottom: Spacing.md,
  },
  actions: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
});
