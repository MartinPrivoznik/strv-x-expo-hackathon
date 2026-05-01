import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';

type Props = { onDone: () => void };

export function ShishaSuccessView({ onDone }: Props) {
  const palette = useThemePalette();
  const scale = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(120, withSpring(1, { damping: 10, stiffness: 160 }));
    ring.value = withDelay(80, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
  }, [scale, ring]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.6 + ring.value * 0.6 }],
    opacity: 1 - ring.value,
  }));

  return (
    <Screen>
      <View style={styles.successWrap}>
        <View style={styles.checkArea}>
          <Animated.View
            style={[styles.ring, { borderColor: palette.primary }, ringStyle]}
          />
          <Animated.View
            style={[styles.check, { backgroundColor: palette.primary }, checkStyle]}
          >
            <Ionicons name="checkmark" size={48} color={palette.background} />
          </Animated.View>
        </View>

        <ThemedText
          variant="display"
          rounded
          align="center"
          style={{ marginTop: Spacing.xl, fontWeight: '700' }}
        >
          On its way
        </ThemedText>
        <ThemedText
          variant="body"
          muted
          align="center"
          style={{ marginTop: Spacing.sm, maxWidth: 320 }}
        >
          We&apos;re preparing your bowl. Settle in — it&apos;ll find you in a few minutes.
        </ThemedText>
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Button label="Back to menu" onPress={onDone} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  checkArea: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
  },
  check: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
