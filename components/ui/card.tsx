import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';

type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  selected?: boolean;
  style?: ViewStyle;
};

export function Card({ children, onPress, selected, style }: CardProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const cardStyle: ViewStyle = {
    backgroundColor: palette.surface,
    borderColor: selected ? palette.primary : palette.border,
    borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
  };

  if (!onPress) {
    return <View style={[styles.base, cardStyle, style]}>{children}</View>;
  }

  return (
    <Pressable
      onPress={() => {
        haptics.light();
        onPress();
      }}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
      style={({ pressed }) => [
        styles.base,
        cardStyle,
        { opacity: pressed ? 0.9 : 1 },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
});
