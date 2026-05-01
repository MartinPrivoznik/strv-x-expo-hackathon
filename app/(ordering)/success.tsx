import { useLocalSearchParams, useRouter } from 'expo-router';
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

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Screen } from '@/components/ui/screen';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useOrderStore } from '@/store/order-store';

export default function SuccessScreen() {
  const params = useLocalSearchParams<{ type?: string; orderId?: string }>();
  const router = useRouter();
  const startShisha = useOrderStore((s) => s.startShisha);
  const startTea = useOrderStore((s) => s.startTea);
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const isShisha = params.type === 'shisha';
  const messageTitle = isShisha ? 'Bowl on the way' : 'Tea is being prepared';
  const messageBody = isShisha
    ? 'Your shisha is being prepared. The next bowl is yours when you’re ready.'
    : 'Your tea will arrive shortly. Take a moment, breathe, enjoy.';

  const scale = useSharedValue(0);
  const fade = useSharedValue(0);
  const ringScale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 180 });
    fade.value = withDelay(180, withTiming(1, { duration: 400 }));
    ringScale.value = withDelay(
      80,
      withTiming(1.6, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [scale, fade, ringScale]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: 1 - (ringScale.value - 1) * 1.5,
  }));
  const textStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.iconWrap}>
          <Animated.View
            style={[
              styles.ring,
              { borderColor: palette.primary },
              ringStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.iconCircle,
              { backgroundColor: palette.primary },
              iconStyle,
            ]}
          >
            <IconSymbol name="checkmark" size={44} color="#fff" />
          </Animated.View>
        </View>
        <Animated.View style={[styles.textWrap, textStyle]}>
          <ThemedText style={styles.title}>{messageTitle}</ThemedText>
          <ThemedText style={[styles.body, { color: palette.textMuted }]}>
            {messageBody}
          </ThemedText>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <Button
          label={isShisha ? 'Order tea next' : 'Order shisha next'}
          variant="secondary"
          hapticOnPress="light"
          onPress={() => {
            if (isShisha) {
              startTea();
              router.replace('/(ordering)/tea');
            } else {
              startShisha();
              router.replace('/(ordering)/shisha');
            }
          }}
        />
        <Button
          label="Done"
          hapticOnPress="light"
          onPress={() => router.replace('/(access)/home')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
    height: 140,
  },
  ring: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    gap: Spacing.sm,
    alignItems: 'center',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '600',
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
});
