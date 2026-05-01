import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';

import { IconSymbol } from './icon-symbol';

type StepHeaderProps = {
  title: string;
  subtitle?: string;
  step?: number;
  totalSteps?: number;
  onBack?: () => void;
};

export function StepHeader({
  title,
  subtitle,
  step,
  totalSteps,
  onBack,
}: StepHeaderProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const router = useRouter();

  const handleBack = () => {
    haptics.light();
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityLabel="Go back"
          android_ripple={{ color: 'rgba(0,0,0,0.06)', borderless: true, radius: 22 }}
          style={styles.backBtn}
        >
          <IconSymbol name="chevron.left" size={24} color={palette.text} />
        </Pressable>
        {step && totalSteps ? (
          <View
            style={[
              styles.stepPill,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
          >
            <ThemedText style={styles.stepText}>
              Step {step} / {totalSteps}
            </ThemedText>
          </View>
        ) : (
          <View />
        )}
      </View>
      <ThemedText style={styles.title}>{title}</ThemedText>
      {subtitle ? (
        <ThemedText style={[styles.subtitle, { color: palette.textMuted }]}>
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  stepPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
});
