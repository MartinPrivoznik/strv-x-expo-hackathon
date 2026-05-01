import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TEAS } from '@/components/tea/teas';
import { Card } from '@/components/ui/card';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { SHISHA_PRICE_CZK, formatCzk } from '@/lib/pricing';
import { useTable } from '@/store/table-store';

export default function HomeScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { table, clearTable } = useTable();
  const minTeaPrice = Math.min(...TEAS.map((t) => t.priceCzk));

  const handleLeave = () => {
    clearTable();
    router.replace('/(access)');
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require('@/assets/images/klubcajovna.png')}
              style={[styles.logoMark, { tintColor: palette.accent }]}
              resizeMode="contain"
            />
            <View style={{ flex: 1 }}>
              <ThemedText variant="micro" muted style={styles.brandEyebrow}>
                KLUB ČAJOVNA
              </ThemedText>
              <ThemedText variant="small" muted>
                Čaj · Vodní dýmka
              </ThemedText>
            </View>
            <View style={[styles.tableTag, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={[styles.dot, { backgroundColor: palette.accent }]} />
              <ThemedText variant="small" rounded>
                {table?.label ?? 'Table'}
              </ThemedText>
              <Pressable onPress={handleLeave} hitSlop={8}>
                <Ionicons name="close" size={14} color={palette.textMuted} />
              </Pressable>
            </View>
          </View>

          <View style={{ marginTop: Spacing.xl }}>
            <ThemedText variant="eyebrow" muted>
              Choose your ritual
            </ThemedText>
            <ThemedText variant="display" rounded style={{ marginTop: Spacing.xs }}>
              What will it be{'\n'}today?
            </ThemedText>
            <ThemedText variant="body" muted style={{ marginTop: Spacing.md, lineHeight: 24 }}>
              Build a custom shisha bowl or step into the slow art of brewing tea. Each is its own little game.
            </ThemedText>
          </View>
        </View>

        <View style={styles.cards}>
          <Card
            onPress={() => router.push('/(ordering)/shisha')}
            style={[styles.featureCard, { backgroundColor: palette.surfaceAlt }]}
          >
            <View style={styles.cardIcon}>
              <MaterialCommunityIcons name="smoking-pipe" size={28} color={palette.accent} />
            </View>
            <View style={styles.cardBody}>
              <ThemedText variant="eyebrow" muted numberOfLines={1}>
                Build your bowl
              </ThemedText>
              <View style={styles.titleRow}>
                <ThemedText variant="title" rounded numberOfLines={1} style={{ marginTop: 2, flexShrink: 1 }}>
                  Shisha
                </ThemedText>
                <View style={[styles.pricePill, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                  <ThemedText variant="micro" rounded color={palette.accent} style={styles.priceText}>
                    {formatCzk(SHISHA_PRICE_CZK)}
                  </ThemedText>
                </View>
              </View>
              <ThemedText variant="small" muted style={{ marginTop: Spacing.sm }}>
                Mix flavors, dial in the heat, watch the smoke rise.
              </ThemedText>
            </View>
            <View style={[styles.cardArrow, { backgroundColor: palette.background }]}>
              <Ionicons name="arrow-forward" size={18} color={palette.text} />
            </View>
          </Card>

          <Card
            onPress={() => router.push('/(ordering)/tea/method')}
            style={[styles.featureCard, { backgroundColor: palette.surface }]}
          >
            <View style={styles.cardIcon}>
              <MaterialCommunityIcons name="tea" size={28} color={palette.primary} />
            </View>
            <View style={styles.cardBody}>
              <ThemedText variant="eyebrow" muted numberOfLines={1}>
                Brew with intention
              </ThemedText>
              <View style={styles.titleRow}>
                <ThemedText variant="title" rounded numberOfLines={1} style={{ marginTop: 2, flexShrink: 1 }}>
                  Tea
                </ThemedText>
                <View style={[styles.pricePill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                  <ThemedText variant="micro" rounded color={palette.accent} style={styles.priceText}>
                    from {formatCzk(minTeaPrice)}
                  </ThemedText>
                </View>
              </View>
              <ThemedText variant="small" muted style={{ marginTop: Spacing.sm }}>
                Gong Fu or single brew. Choose leaves, vessels, temperature.
              </ThemedText>
            </View>
            <View style={[styles.cardArrow, { backgroundColor: palette.background }]}>
              <Ionicons name="arrow-forward" size={18} color={palette.text} />
            </View>
          </Card>
        </View>

        <View style={[styles.note, { borderColor: palette.border }]}>
          <Ionicons name="leaf-outline" size={16} color={palette.textMuted} />
          <ThemedText variant="small" muted style={{ flex: 1 }}>
            Your order is sent straight to the bar. We&apos;ll bring it to {table?.label.toLowerCase() ?? 'your table'}.
          </ThemedText>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.xxl },
  header: {},
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoMark: {
    width: 40,
    height: 40,
  },
  brandEyebrow: {
    letterSpacing: 1.6,
    fontWeight: '700',
  },
  tableTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  cards: { gap: Spacing.lg },
  featureCard: {
    minHeight: 160,
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  cardIcon: {
    width: 56, height: 56, borderRadius: Radius.lg,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  cardBody: { flex: 1, minWidth: 0 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  pricePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  priceText: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  cardArrow: {
    width: 40, height: 40, borderRadius: Radius.pill,
    alignItems: 'center', justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
