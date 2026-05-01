import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TeaTray } from '@/components/tea/tea-tray';
import { TeawareCard } from '@/components/tea/teaware-card';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { StepHeader } from '@/components/ui/step-header';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { type Teaware } from '@/lib/firestore';
import { useOrderStore } from '@/store/order-store';

const TEAWARE_OPTIONS: Teaware[] = ['glass', 'clay', 'decorated'];

export default function TeaSetupScreen() {
  const builder = useOrderStore((s) => s.builder);
  const setTeaware = useOrderStore((s) => s.setTeaware);
  const setTemperature = useOrderStore((s) => s.setTemperature);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (!builder || builder.type !== 'tea') return <Redirect href="/(ordering)/tea" />;
  if (!builder.prep || !builder.teaId) return <Redirect href="/(ordering)/tea" />;

  const canContinue = !!builder.teaware;

  return (
    <Screen scroll>
      <StepHeader
        title="Prepare the tray"
        subtitle="Pick the teaware and temperature for your brew."
        step={3}
        totalSteps={4}
      />

      <TeaTray
        prep={builder.prep}
        teaName={builder.teaName ?? ''}
        teaware={builder.teaware}
        temperatureC={builder.temperatureC}
      />

      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: palette.textMuted }]}>
          Teaware
        </ThemedText>
        <View style={styles.teawareRow}>
          {TEAWARE_OPTIONS.map((tw) => (
            <TeawareCard
              key={tw}
              teaware={tw}
              selected={builder.teaware === tw}
              onPress={() => {
                haptics.light();
                setTeaware(tw);
              }}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: palette.textMuted }]}>
          Water temperature
        </ThemedText>
        <View style={styles.tempRow}>
          <ThemedText style={styles.tempEnd}>60°</ThemedText>
          <ThemedText style={[styles.tempValue, { color: palette.primary }]}>
            {builder.temperatureC}°C
          </ThemedText>
          <ThemedText style={styles.tempEnd}>100°</ThemedText>
        </View>
        <Slider
          value={builder.temperatureC}
          min={60}
          max={100}
          step={1}
          onChange={setTemperature}
        />
      </View>

      <View style={styles.actions}>
        <Button
          label="Continue"
          size="lg"
          disabled={!canContinue}
          hapticOnPress="light"
          onPress={() => router.push('/(ordering)/tea/confirm')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  teawareRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tempEnd: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    opacity: 0.55,
  },
  tempValue: {
    fontFamily: Fonts.serif,
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '600',
  },
  actions: {
    marginTop: Spacing.xxl,
  },
});
