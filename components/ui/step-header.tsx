import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/text';
import { useThemePalette } from '@/components/ui/screen';

type Props = {
  totalSteps: number;
  eyebrow: string;
  /** Static mode: 1-based index of the active step. */
  step?: number;
  /** Animated mode: 0-based shared value (0..totalSteps-1) for live dot animation. */
  progress?: SharedValue<number>;
  onBack?: () => void;
};

export function StepHeader({ step, totalSteps, eyebrow, onBack, progress }: Props) {
  const palette = useThemePalette();
  const router = useRouter();

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={handleBack}
        hitSlop={12}
        style={[styles.iconBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Ionicons name="chevron-back" size={20} color={palette.text} />
      </Pressable>
      <View style={styles.middle}>
        <ThemedText variant="eyebrow" muted align="center">
          {eyebrow}
        </ThemedText>
        <View style={styles.dots}>
          {Array.from({ length: totalSteps }).map((_, i) =>
            progress ? (
              <AnimatedDot
                key={i}
                index={i}
                progress={progress}
                activeColor={palette.primary}
                inactiveColor={palette.border}
              />
            ) : (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i < (step ?? 0) ? palette.primary : palette.border,
                    width: i === (step ?? 0) - 1 ? 22 : 8,
                  },
                ]}
              />
            ),
          )}
        </View>
      </View>
      <View style={styles.iconBtn} />
    </View>
  );
}

function AnimatedDot({
  index,
  progress,
  activeColor,
  inactiveColor,
}: {
  index: number;
  progress: SharedValue<number>;
  activeColor: string;
  inactiveColor: string;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    // Activeness peaks at 1 when progress === index, 0 when one step away.
    const distance = Math.abs(progress.value - index);
    const activeness = Math.max(0, 1 - distance);
    const width = interpolate(activeness, [0, 1], [8, 22]);
    const backgroundColor = interpolateColor(
      activeness,
      [0, 1],
      [inactiveColor, activeColor],
    );
    return { width, backgroundColor };
  });

  return <Animated.View style={[styles.dot, animatedStyle]} />;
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
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  middle: { flex: 1, alignItems: 'center', gap: 6 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
});
