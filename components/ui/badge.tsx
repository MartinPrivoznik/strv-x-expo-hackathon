import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { type OrderStatus } from '@/lib/firestore';

type BadgeProps = {
  status: OrderStatus;
};

const COPY: Record<OrderStatus, string> = {
  pending: 'Pending',
  preparing: 'Preparing',
  ready: 'Ready',
  cancelled: 'Cancelled',
};

export function StatusBadge({ status }: BadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const tones: Record<OrderStatus, { bg: string; fg: string }> = {
    pending: { bg: palette.warning + '22', fg: palette.warning },
    preparing: { bg: palette.primary + '22', fg: palette.primary },
    ready: { bg: palette.success + '22', fg: palette.success },
    cancelled: { bg: palette.danger + '22', fg: palette.danger },
  };
  const tone = tones[status];

  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.fg }]}>{COPY[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  text: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
