import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Smoke } from '@/components/shisha/smoke';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { StepHeader } from '@/components/ui/step-header';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useOrderStore } from '@/store/order-store';

export default function ShishaStrengthScreen() {
  const builder = useOrderStore((s) => s.builder);
  const setStrength = useOrderStore((s) => s.setStrength);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (!builder || builder.type !== 'shisha') return <Redirect href="/(ordering)/shisha" />;

  const strength = builder.strength;

  return (
    <Screen>
      <StepHeader
        title="Set the strength"
        subtitle="Slide to choose how strong the bowl burns."
        step={2}
        totalSteps={3}
      />

      <View style={styles.smokeContainer}>
        <Smoke strength={strength} />
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.scaleRow}>
          <ThemedText style={styles.scaleEnd}>Subtle</ThemedText>
          <ThemedText style={[styles.value, { color: palette.primary }]}>
            {strength}
          </ThemedText>
          <ThemedText style={styles.scaleEnd}>Bold</ThemedText>
        </View>
        <Slider
          value={strength}
          min={1}
          max={10}
          step={1}
          onChange={setStrength}
        />
        <View style={styles.tickRow}>
          {Array.from({ length: 10 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.tick,
                {
                  backgroundColor:
                    i + 1 <= strength ? palette.primary : palette.border,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.continueWrapper}>
        <Button
          label="Continue"
          size="lg"
          hapticOnPress="light"
          onPress={() => router.push('/(ordering)/shisha/confirm')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  smokeContainer: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
  },
  card: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  scaleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scaleEnd: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    opacity: 0.55,
  },
  value: {
    fontFamily: Fonts.serif,
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '600',
  },
  tickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  tick: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  continueWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: Spacing.lg,
  },
});
