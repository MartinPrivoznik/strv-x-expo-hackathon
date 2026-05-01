import { Redirect, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { type TeaPrep } from '@/lib/firestore';
import { useOrderStore } from '@/store/order-store';

type Option = {
  prep: TeaPrep;
  title: string;
  body: string;
  details: string[];
};

const OPTIONS: Option[] = [
  {
    prep: 'gongfu',
    title: 'Gong Fu',
    body: 'Traditional Chinese preparation on a tea tray. Multiple short steeps.',
    details: ['Yixing-style teapot', 'Sips, not mugs', 'Layered evolution'],
  },
  {
    prep: 'single',
    title: 'Single Brew',
    body: 'A simple, generous pot. Steeped once, served straight.',
    details: ['Glass teapot 0.6 L', 'One steep', 'Quick and clean'],
  },
];

export default function TeaPrepScreen() {
  const builder = useOrderStore((s) => s.builder);
  const startTea = useOrderStore((s) => s.startTea);
  const setPrep = useOrderStore((s) => s.setPrep);
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  useEffect(() => {
    if (!builder || builder.type !== 'tea') startTea();
  }, [builder, startTea]);

  if (builder && builder.type === 'shisha') return <Redirect href="/(ordering)/shisha" />;
  if (!builder) return null;

  return (
    <Screen scroll>
      <StepHeader
        title="How will we prepare your tea?"
        subtitle="Pick the path that fits your moment."
        step={1}
        totalSteps={4}
        onBack={() => router.replace('/(access)/home')}
      />

      <View style={styles.list}>
        {OPTIONS.map((option) => {
          const selected = builder.type === 'tea' && builder.prep === option.prep;
          return (
            <Pressable
              key={option.prep}
              onPress={() => {
                haptics.light();
                setPrep(option.prep);
                router.push('/(ordering)/tea/select');
              }}
              android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: palette.surface,
                  borderColor: selected ? palette.primary : palette.border,
                  borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
                  opacity: pressed ? 0.94 : 1,
                },
              ]}
            >
              <View style={[styles.iconWrap, { backgroundColor: palette.surfaceMuted }]}>
                <IconSymbol
                  name={option.prep === 'gongfu' ? 'cup.and.saucer' : 'leaf'}
                  size={28}
                  color={palette.primary}
                />
              </View>
              <ThemedText style={styles.title}>{option.title}</ThemedText>
              <ThemedText style={[styles.body, { color: palette.textMuted }]}>
                {option.body}
              </ThemedText>
              <View style={styles.detailRow}>
                {option.details.map((d) => (
                  <View
                    key={d}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <ThemedText style={styles.chipText}>{d}</ThemedText>
                  </View>
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.lg },
  option: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
