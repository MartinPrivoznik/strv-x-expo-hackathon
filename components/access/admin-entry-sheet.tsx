import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheet,
            {
              backgroundColor: palette.surface,
              paddingBottom: insets.bottom + Spacing.lg,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.border }]} />
          <ThemedText variant="title" rounded>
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
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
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
