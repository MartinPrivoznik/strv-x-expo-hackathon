import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Accordion } from '@/components/tea/accordion';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { type TeaGroup } from '@/lib/firestore';
import { TEA_GROUP_LABELS, type TeaCatalogEntry, teasByGroup } from '@/lib/teas';
import { useOrderStore } from '@/store/order-store';

const GROUP_ORDER: TeaGroup[] = ['green', 'oolong', 'puerh'];

const GROUP_BLURB: Record<TeaGroup, string> = {
  green: 'Bright, fresh, vegetal. Lower brewing temperatures.',
  oolong: 'Floral to roasted. The most varied family.',
  puerh: 'Earthy, aged, deep. Forgiving and warming.',
};

export default function TeaSelectScreen() {
  const builder = useOrderStore((s) => s.builder);
  const selectTea = useOrderStore((s) => s.selectTea);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [preview, setPreview] = useState<TeaCatalogEntry | null>(null);

  if (!builder || builder.type !== 'tea') return <Redirect href="/(ordering)/tea" />;
  if (!builder.prep) return <Redirect href="/(ordering)/tea" />;

  return (
    <Screen scroll>
      <StepHeader
        title="Choose your tea"
        subtitle="Tap a leaf to read its character. Confirm to continue."
        step={2}
        totalSteps={4}
      />

      <View style={styles.list}>
        {GROUP_ORDER.map((group, idx) => (
          <Accordion
            key={group}
            title={TEA_GROUP_LABELS[group]}
            subtitle={GROUP_BLURB[group]}
            initialOpen={idx === 0}
          >
            {teasByGroup(group).map((tea) => (
              <Pressable
                key={tea.id}
                onPress={() => {
                  haptics.light();
                  setPreview(tea);
                }}
                android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
                style={({ pressed }) => [
                  styles.teaRow,
                  {
                    borderColor: palette.border,
                    backgroundColor: palette.background,
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
              >
                <ThemedText style={styles.teaName}>{tea.name}</ThemedText>
                <ThemedText
                  numberOfLines={1}
                  style={[styles.teaBlurb, { color: palette.textMuted }]}
                >
                  {tea.description}
                </ThemedText>
              </Pressable>
            ))}
          </Accordion>
        ))}
      </View>

      <Modal
        visible={!!preview}
        transparent
        animationType="fade"
        onRequestClose={() => setPreview(null)}
        statusBarTranslucent
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setPreview(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            {preview && (
              <>
                <ThemedText style={styles.modalTitle}>{preview.name}</ThemedText>
                <ThemedText
                  style={[styles.modalGroup, { color: palette.textMuted }]}
                >
                  {TEA_GROUP_LABELS[preview.group]}
                </ThemedText>
                <ThemedText style={styles.modalBody}>{preview.description}</ThemedText>
                <View style={styles.modalActions}>
                  <Button
                    label="Back"
                    variant="ghost"
                    onPress={() => setPreview(null)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    label="Choose this tea"
                    onPress={() => {
                      const t = preview;
                      setPreview(null);
                      haptics.medium();
                      selectTea({ id: t.id, name: t.name, group: t.group });
                      router.push('/(ordering)/tea/setup');
                    }}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.md },
  teaRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  teaName: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
  },
  teaBlurb: {
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  modalTitle: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600',
  },
  modalGroup: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  modalBody: {
    fontSize: 15,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
