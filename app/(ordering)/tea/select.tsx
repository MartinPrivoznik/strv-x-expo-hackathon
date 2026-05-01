import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';

import { CATEGORY_DESCRIPTIONS, CATEGORY_LABELS, TEAS } from '@/components/tea/teas';
import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder, type TeaCategory } from '@/store/order-store';

const ORDER: TeaCategory[] = ['green', 'oolong', 'puerh'];

export default function TeaSelectScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { tea, selectTea } = useOrder();
  const [open, setOpen] = useState<TeaCategory | null>(tea.category ?? 'green');

  const toggle = (cat: TeaCategory) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen((prev) => (prev === cat ? null : cat));
  };

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={2} totalSteps={4} eyebrow="Tea · Step 2 of 4" />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" serif>
            Pick your leaves
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Three families. Tap a tea to choose it.
          </ThemedText>
        </View>

        {ORDER.map((cat) => {
          const isOpen = open === cat;
          const teasInCat = TEAS.filter((t) => t.category === cat);
          return (
            <Animated.View
              key={cat}
              layout={LinearTransition.springify().damping(18).stiffness(180)}
              style={[styles.section, { backgroundColor: palette.surface, borderColor: palette.border }]}
            >
              <Pressable onPress={() => toggle(cat)} style={styles.sectionHeader}>
                <View style={{ flex: 1 }}>
                  <ThemedText variant="subtitle" serif>{CATEGORY_LABELS[cat]}</ThemedText>
                  <ThemedText variant="small" muted style={{ marginTop: 2 }}>
                    {CATEGORY_DESCRIPTIONS[cat]}
                  </ThemedText>
                </View>
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={palette.textMuted}
                />
              </Pressable>

              {isOpen ? (
                <Animated.View
                  entering={FadeIn.duration(220)}
                  exiting={FadeOut.duration(120)}
                  style={styles.teaList}
                >
                  {teasInCat.map((t) => {
                    const selected = tea.teaId === t.id;
                    return (
                      <Pressable
                        key={t.id}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                          selectTea(t.id, t.category);
                        }}
                        style={[
                          styles.teaRow,
                          {
                            backgroundColor: selected ? palette.background : 'transparent',
                            borderColor: selected ? palette.primary : palette.border,
                          },
                        ]}
                      >
                        <View style={[styles.leafSwatch, { backgroundColor: t.leafColor }]} />
                        <View style={{ flex: 1 }}>
                          <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                            {t.name}
                          </ThemedText>
                          <ThemedText variant="micro" muted style={{ marginTop: 2 }}>
                            {t.origin}
                          </ThemedText>
                          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
                            {t.description}
                          </ThemedText>
                        </View>
                        {selected ? (
                          <View style={[styles.check, { backgroundColor: palette.primary }]}>
                            <Ionicons name="checkmark" size={14} color={palette.background} />
                          </View>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </Animated.View>
              ) : null}
            </Animated.View>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
        <Button
          label="Set up the brew"
          onPress={() => router.push('/(ordering)/tea/setup')}
          disabled={!tea.teaId}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxxl, gap: Spacing.md },
  intro: { marginBottom: Spacing.sm },
  section: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  teaList: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  teaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  leafSwatch: {
    width: 36, height: 36, borderRadius: Radius.pill,
    marginTop: 2,
  },
  check: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 4,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
