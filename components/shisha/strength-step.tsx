import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { HookahCrown } from '@/components/shisha/hookah-crown';
import { Smoke } from '@/components/shisha/smoke';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

const LABELS = [
  '',
  'Whisper',
  'Soft',
  'Easy',
  'Mellow',
  'Balanced',
  'Warm',
  'Bold',
  'Strong',
  'Fierce',
  'Inferno',
];

type Props = {
  onContinue: () => void;
};

export function StrengthStep({ onContinue }: Props) {
  const palette = useThemePalette();
  const { shisha, setStrength } = useOrder();

  // Map 1..10 → 0..1 heat used by the HMS coal glow
  const heat = (shisha.strength - 1) / 9;

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
          Set the strength
        </ThemedText>
        <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
          The HMS is on. Dial the coals from a whisper to an inferno to decide the strength of your shisha.
        </ThemedText>
      </View>

      <View style={styles.stage}>
        <View style={styles.smokeWrap} pointerEvents="none">
          <Smoke intensity={shisha.strength} size={260} />
        </View>
        <View pointerEvents="none" style={styles.crownOnTop}>
          <HookahCrown
            ingredients={shisha.ingredients}
            scale={1.15}
            showHms
            heat={heat}
            cropTo="cup"
          />
        </View>
      </View>

      <View
        style={[styles.controls, { borderColor: palette.border, backgroundColor: palette.surface }]}
      >
        <View style={styles.valueRow}>
          <View>
            <ThemedText variant="eyebrow" muted>
              Strength
            </ThemedText>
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
          <ThemedText variant="micro" muted>
            1
          </ThemedText>
          <ThemedText variant="micro" muted>
            10
          </ThemedText>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Button
          label="Review your order"
          onPress={onContinue}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  intro: { paddingHorizontal: Spacing.xl },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
