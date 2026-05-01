import { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  children: ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
};

export function Screen({ children, edges = ['top', 'bottom'], style, padded = true }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: palette.background }]}>
      <View style={[styles.inner, padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

export function useThemePalette() {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme];
}

export function useBottomInset() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, Spacing.lg);
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: { flex: 1 },
  padded: { paddingHorizontal: Spacing.xl },
});
