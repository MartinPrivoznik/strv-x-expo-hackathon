import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { CATEGORY_COLORS, TEA_BY_ID, TEAWARE } from '@/components/tea/teas';
import { TeaCup } from '@/components/tea/tea-cup';
import { TeaTray } from '@/components/tea/tea-tray';
import { Teapot } from '@/components/tea/teapot';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

const TRAY_W = 320;
const TRAY_H = 200;

export default function TeaSetupScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { tea, setTeaware, setTemperature } = useOrder();

  const selectedTea = tea.teaId ? TEA_BY_ID[tea.teaId] : null;
  const method = tea.method ?? 'gongfu';

  // For Gong Fu we lay out 4 small cups; Single Brew gets 2 larger ones.
  const cupCount = method === 'gongfu' ? 4 : 2;
  const cupSize = method === 'gongfu' ? 30 : 38;

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={3} totalSteps={4} eyebrow="Tea · Step 3 of 4" />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
            Set the table
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Choose your vessels and dial in the temperature.
          </ThemedText>
        </View>

        <View style={styles.trayWrap}>
          <TeaTray width={TRAY_W} height={TRAY_H}>
            {/* Teapot — sits centered toward the back of the tray */}
            <View style={styles.teapotSlot}>
              <Teapot
                method={method}
                vesselColor={selectedTea ? CATEGORY_COLORS[selectedTea.category] : undefined}
                liquidColor={selectedTea?.leafColor}
                size={108}
              />
            </View>

            {/* Cups — appear in a row at the front when teaware is picked */}
            {tea.teaware ? (
              <Animated.View
                key={tea.teaware /* re-trigger entering anim on change */}
                entering={FadeIn.duration(280)}
                exiting={FadeOut.duration(160)}
                style={styles.cupRow}
              >
                {Array.from({ length: cupCount }).map((_, i) => (
                  <TeaCup
                    key={i}
                    variant={tea.teaware!}
                    teaColor={selectedTea?.leafColor}
                    size={cupSize}
                    delay={i * 90}
                  />
                ))}
              </Animated.View>
            ) : null}
          </TeaTray>
        </View>

        <View style={styles.section}>
          <ThemedText variant="eyebrow" muted style={{ paddingHorizontal: Spacing.xl }}>
            Teaware
          </ThemedText>
          <View style={styles.teawareRow}>
            {TEAWARE.map((tw) => {
              const selected = tea.teaware === tw.id;
              return (
                <Pressable
                  key={tw.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setTeaware(tw.id);
                  }}
                  style={[
                    styles.teawareCard,
                    {
                      backgroundColor: palette.surface,
                      borderColor: selected ? palette.text : palette.border,
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.cupPreview}>
                    <TeaCup variant={tw.id} teaColor={selectedTea?.leafColor} size={32} />
                  </View>
                  <ThemedText variant="small" rounded style={{ fontWeight: '600', marginTop: Spacing.sm }}>
                    {tw.name}
                  </ThemedText>
                  <ThemedText variant="micro" muted style={{ marginTop: 2 }}>
                    {tw.subtitle}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.tempSection, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.tempHeader}>
            <View>
              <ThemedText variant="eyebrow" muted>Water</ThemedText>
              <View style={styles.tempValue}>
                <ThemedText variant="display" rounded style={{ fontWeight: '700' }}>
                  {tea.temperature}
                </ThemedText>
                <ThemedText variant="subtitle" rounded muted>°C</ThemedText>
              </View>
            </View>
            <View style={[styles.tempHint, { backgroundColor: palette.surfaceAlt }]}>
              <Ionicons name="thermometer-outline" size={14} color={palette.text} />
              <ThemedText variant="small" rounded>
                {selectedTea ? `Suggested ${selectedTea.defaultTemp}°C` : '—'}
              </ThemedText>
            </View>
          </View>
          <Slider
            value={tea.temperature}
            min={60}
            max={100}
            step={1}
            onChange={setTemperature}
            fillColor={palette.accent}
          />
          <View style={styles.scaleRow}>
            <ThemedText variant="micro" muted>60°</ThemedText>
            <ThemedText variant="micro" muted>100°</ThemedText>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
        <Button
          label="Review your order"
          onPress={() => router.push('/(ordering)/tea/confirm')}
          disabled={!tea.teaware}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { paddingBottom: Spacing.xxxl, gap: Spacing.xl },
  intro: { paddingHorizontal: Spacing.xl },
  trayWrap: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  teapotSlot: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
  },
  cupRow: {
    position: 'absolute',
    bottom: 6,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  section: { gap: Spacing.md },
  teawareRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  teawareCard: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  cupPreview: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tempSection: {
    marginHorizontal: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  tempHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  tempValue: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  tempHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
