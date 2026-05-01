import { BlurView } from 'expo-blur';
import { type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Slide-up sheet vs centered card. Default: 'sheet'. */
  variant?: 'sheet' | 'card';
  children: ReactNode;
};

/**
 * iOS-native-feeling modal with a frosted-glass backdrop. Tapping the
 * backdrop dismisses; tapping inside the content does not.
 */
export function BlurModal({ visible, onClose, variant = 'sheet', children }: Props) {
  const palette = useThemePalette();
  const scheme = useColorScheme() ?? 'light';

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 30 : 60}
          tint={scheme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.tintOverlay} pointerEvents="none" />
      </Pressable>

      {visible ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(120)}
          pointerEvents="box-none"
          style={
            variant === 'sheet' ? styles.sheetWrap : styles.cardWrap
          }
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              variant === 'sheet' ? styles.sheet : styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
              Shadow.lg,
            ]}
          >
            {children}
          </Pressable>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  tintOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  sheetWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  sheet: {
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.xl,
  },
});
