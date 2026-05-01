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
  done: 'Done',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

export function StatusBadge({ status }: BadgeProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const tones: Record<OrderStatus, { bg: string; fg: string }> = {
    pending: { bg: palette.gold + '22', fg: palette.gold },
    preparing: { bg: palette.accent + '22', fg: palette.accent },
    done: { bg: palette.surfaceAlt, fg: palette.text },
    paid: { bg: palette.surfaceMuted, fg: palette.textMuted },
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
