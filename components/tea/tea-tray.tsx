import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useThemePalette } from '@/components/ui/screen';
import { Radius, Spacing } from '@/constants/theme';

type Props = {
  children: ReactNode;
  height?: number;
};

export function TeaTray({ children, height = 240 }: Props) {
  const palette = useThemePalette();
  return (
    <View style={styles.outer}>
      <View
        style={[
          styles.tray,
          {
            height,
            backgroundColor: palette.surfaceAlt,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={[styles.grain, { backgroundColor: palette.border }]} />
        <View style={[styles.grain, styles.grain2, { backgroundColor: palette.border }]} />
        {children}
      </View>
      <View style={[styles.shadow, { backgroundColor: 'rgba(20, 14, 6, 0.18)' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  tray: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  grain: {
    position: 'absolute',
    height: 1,
    left: 0, right: 0,
    top: '35%',
    opacity: 0.4,
  },
  grain2: {
    top: '65%',
  },
  shadow: {
    height: 14,
    marginHorizontal: Spacing.xxl,
    borderRadius: Radius.pill,
    opacity: 0.3,
    transform: [{ translateY: -8 }, { scaleY: 0.5 }],
  },
});
