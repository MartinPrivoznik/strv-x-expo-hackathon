import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { HookahCrown } from '@/components/shisha/hookah-crown';
import { Smoke } from '@/components/shisha/smoke';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

const LABELS = ['', 'Whisper', 'Soft', 'Easy', 'Mellow', 'Balanced', 'Warm', 'Bold', 'Strong', 'Fierce', 'Inferno'];

export default function ShishaStrengthScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { shisha, setStrength } = useOrder();

  // Map 1..10 → 0..1 heat used by the HMS coal glow
  const heat = (shisha.strength - 1) / 9;

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={2} totalSteps={3} eyebrow="Shisha · Step 2 of 3" />
      </View>

      <View style={styles.intro}>
        <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
          Set the heat
        </ThemedText>
        <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
          The HMS is on. Dial the coals from a whisper to an inferno.
        </ThemedText>
      </View>

      <View style={styles.stage}>
        {/* Smoke layer — centered above the HMS, behind the crown */}
        <View style={styles.smokeWrap} pointerEvents="none">
          <Smoke intensity={shisha.strength} size={260} />
        </View>
        {/* Crown with HMS on top, coals glowing per heat */}
        <View pointerEvents="none" style={styles.crownOnTop}>
          <HookahCrown
            ingredients={shisha.ingredients}
            scale={0.95}
            showHms
            heat={heat}
          />
        </View>
      </View>

      <View style={[styles.controls, { borderColor: palette.border, backgroundColor: palette.surface }]}>
        <View style={styles.valueRow}>
          <View>
            <ThemedText variant="eyebrow" muted>Heat</ThemedText>
            <ThemedText variant="display" rounded style={{ fontWeight: '700' }}>
              {shisha.strength}
            </ThemedText>
          </View>
          <View style={[styles.label, { backgroundColor: palette.surfaceAlt }]}>
            <ThemedText variant="small" rounded style={{ fontWeight: '600' }}>
              {LABELS[shisha.strength]}
            </ThemedText>
          </View>
        </View>

        <Slider
          value={shisha.strength}
          min={1}
          max={10}
          step={1}
          onChange={setStrength}
          fillColor={palette.accent}
        />

        <View style={styles.scaleRow}>
          <ThemedText variant="micro" muted>1</ThemedText>
          <ThemedText variant="micro" muted>10</ThemedText>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Button
          label="Review your order"
          onPress={() => router.push('/(ordering)/shisha/confirm')}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  intro: { paddingHorizontal: Spacing.xl },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  smokeWrap: {
    position: 'absolute',
    bottom: 100,
  },
  crownOnTop: {
    marginBottom: Spacing.xs,
  },
  controls: {
    marginHorizontal: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  label: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
    marginTop: Spacing.lg,
  },
});
