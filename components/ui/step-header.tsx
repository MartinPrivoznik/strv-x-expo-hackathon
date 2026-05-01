import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/text';
import { useThemePalette } from '@/components/ui/screen';

type Props = {
  step: number;
  totalSteps: number;
  eyebrow: string;
  onBack?: () => void;
};

export function StepHeader({ step, totalSteps, eyebrow, onBack }: Props) {
  const palette = useThemePalette();
  const router = useRouter();

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={styles.row}>
      <Pressable onPress={handleBack} hitSlop={12} style={[styles.iconBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Ionicons name="chevron-back" size={20} color={palette.text} />
      </Pressable>
      <View style={styles.middle}>
        <ThemedText variant="eyebrow" muted align="center">{eyebrow}</ThemedText>
        <View style={styles.dots}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i < step ? palette.primary : palette.border,
                  width: i === step - 1 ? 22 : 8,
                },
              ]}
            />
          ))}
        </View>
      </View>
      <View style={styles.iconBtn} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: Radius.pill,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  middle: { flex: 1, alignItems: 'center', gap: 6 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
});
