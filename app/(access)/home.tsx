import { Redirect, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Screen } from '@/components/ui/screen';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { useOrderStore } from '@/store/order-store';
import { useTableStore } from '@/store/table-store';

export default function HomeScreen() {
  const tableId = useTableStore((s) => s.tableId);
  const tableLabel = useTableStore((s) => s.tableLabel);
  const clearTable = useTableStore((s) => s.clearTable);
  const startShisha = useOrderStore((s) => s.startShisha);
  const startTea = useOrderStore((s) => s.startTea);
  const router = useRouter();

  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const cards = useMemo(
    () => [
      {
        key: 'shisha' as const,
        title: 'Shisha',
        body: 'Build a custom bowl. Pick your fruits, mint, ice — choose the strength.',
        icon: 'flame' as const,
        cta: 'Begin shisha order',
        onPress: () => {
          haptics.medium();
          startShisha();
          router.push('/(ordering)/shisha' as never);
        },
      },
      {
        key: 'tea' as const,
        title: 'Tea',
        body: 'Choose Gong Fu or a single brew, then your tea, teaware, and temperature.',
        icon: 'leaf' as const,
        cta: 'Begin tea order',
        onPress: () => {
          haptics.medium();
          startTea();
          router.push('/(ordering)/tea' as never);
        },
      },
    ],
    [router, startShisha, startTea],
  );

  if (!tableId) return <Redirect href="/(access)" />;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <ThemedText style={styles.eyebrow}>Welcome to</ThemedText>
        <ThemedText style={styles.brand}>The Tearoom</ThemedText>
        <View style={[styles.tableBadge, { backgroundColor: palette.surfaceMuted }]}>
          <ThemedText style={styles.tableLabel}>{tableLabel ?? tableId}</ThemedText>
        </View>
      </View>

      <View style={styles.grid}>
        {cards.map((card) => (
          <Pressable
            key={card.key}
            onPress={card.onPress}
            android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: palette.surfaceMuted }]}>
              <IconSymbol name={card.icon} size={28} color={palette.primary} />
            </View>
            <ThemedText style={styles.cardTitle}>{card.title}</ThemedText>
            <ThemedText style={[styles.cardBody, { color: palette.textMuted }]}>
              {card.body}
            </ThemedText>
            <View style={styles.cardCta}>
              <ThemedText style={[styles.cardCtaText, { color: palette.primary }]}>
                {card.cta}
              </ThemedText>
              <IconSymbol name="arrow.right.circle.fill" size={20} color={palette.primary} />
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.footer}>
        <Button
          label="Change table"
          variant="ghost"
          hapticOnPress="light"
          onPress={() => {
            clearTable();
            router.replace('/(access)');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.sm,
  },
  eyebrow: {
    fontSize: 14,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    opacity: 0.55,
  },
  brand: {
    fontFamily: Fonts.serif,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '600',
  },
  tableBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    marginTop: Spacing.sm,
  },
  tableLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  grid: {
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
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
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
  },
  cardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.sm,
  },
  cardCtaText: {
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    marginTop: Spacing.xxl,
    alignItems: 'center',
  },
});
