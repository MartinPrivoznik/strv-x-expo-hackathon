import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TEAS } from '@/components/tea/teas';
import { BlurModal } from '@/components/ui/blur-modal';
import { Card } from '@/components/ui/card';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { SHISHA_PRICE_CZK, formatCzk } from '@/lib/pricing';
import { useTable } from '@/store/table-store';

const ABOUT_ACTIVITIES = [
  { title: 'Tea', body: 'Dozens of varieties and a rich set of brewing tools.' },
  { title: 'Shisha', body: 'An unmistakable character that defines the space.' },
  { title: 'Workshops', body: 'Members lead courses on brewing tea and packing pipes.' },
  { title: 'Tastings', body: 'Themed sessions on rare teas and tobaccos hard to find locally.' },
  { title: 'Travel evenings', body: 'Guests share stories from journeys around the world.' },
  { title: 'Dýmky na Kopci', body: 'Annual pipe meetup at Strahov dorms. Running since 2017.' },
];

export default function HomeScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const aboutMaxHeight = windowHeight - insets.top - Spacing.md;
  const { table, clearTable } = useTable();
  const minTeaPrice = Math.min(...TEAS.map((t) => t.priceCzk));
  const [aboutOpen, setAboutOpen] = useState(false);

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
            <Pressable
              onPress={() => setAboutOpen(true)}
              style={styles.brandPress}
              hitSlop={4}
            >
              <Image
                source={require('@/assets/images/klubcajovna.png')}
                style={[styles.logoMark, { tintColor: palette.accent }]}
                resizeMode="contain"
              />
              <View style={{ flex: 1 }}>
                <View style={styles.brandTitleRow}>
                  <ThemedText variant="micro" muted style={styles.brandEyebrow}>
                    KLUB ČAJOVNA
                  </ThemedText>
                  <Ionicons name="information-circle-outline" size={20} color={palette.accent} />
                </View>
                <ThemedText variant="small" muted>
                  Čaj · Vodní dýmka
                </ThemedText>
              </View>
            </Pressable>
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

          <View style={{ marginTop: Spacing.lg }}>
            <ThemedText variant="eyebrow" muted>
              Choose your ritual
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
            onPress={() => router.push('/(ordering)/tea')}
            style={[styles.featureCard, { backgroundColor: palette.surface }]}
          >
            <View style={styles.cardIcon}>
              <MaterialCommunityIcons name="tea" size={28} color={palette.primary} />
            </View>
            <View style={styles.cardBody}>
              <ThemedText variant="eyebrow" muted numberOfLines={1}>
                Brew sensationally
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

      <BlurModal visible={aboutOpen} onClose={() => setAboutOpen(false)}>
        <View style={{ maxHeight: aboutMaxHeight }}>
          <View style={styles.sheetHeader}>
            <View style={[styles.sheetHandle, { backgroundColor: palette.border }]} />
            <Pressable
              onPress={() => setAboutOpen(false)}
              hitSlop={12}
              style={[
                styles.sheetClose,
                { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
              ]}
            >
              <Ionicons name="chevron-back" size={18} color={palette.text} />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={[
              styles.aboutContent,
              { paddingBottom: insets.bottom + Spacing.xl },
            ]}
            showsVerticalScrollIndicator={false}
          >
          <ThemedText variant="micro" muted style={styles.brandEyebrow}>
            KLUB ČAJOVNA · SINCE 2004
          </ThemedText>
          <ThemedText
            variant="title"
            rounded
            style={{ marginTop: Spacing.xs, fontWeight: '700' }}
          >
            A student club for tea and shisha culture
          </ThemedText>

          <ThemedText variant="body" style={styles.aboutPara}>
            Klub Čajovna is an internal club of the ČVUT Student Union. We offer a quiet, clean space for tea, shisha, and shared experience — a place to find peace of mind alongside knowledge of tea and pipe culture.
          </ThemedText>

          <ThemedText variant="body" muted style={styles.aboutPara}>
            The club was founded in 2004 by students who used to visit a nearby commercial tea house. When that place closed, they built this club to carry the tradition forward. Generations of members have since kept it alive and passed it on.
          </ThemedText>

          <ThemedText variant="eyebrow" muted style={styles.aboutSection}>
            WHAT WE DO
          </ThemedText>

          <View style={styles.activities}>
            {ABOUT_ACTIVITIES.map((act) => (
              <View key={act.title} style={styles.activityRow}>
                <View style={[styles.activityDot, { backgroundColor: palette.accent }]} />
                <View style={{ flex: 1 }}>
                  <ThemedText variant="body" rounded style={{ fontWeight: '600' }}>
                    {act.title}
                  </ThemedText>
                  <ThemedText variant="small" muted style={styles.activityBody}>
                    {act.body}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>

          <ThemedText variant="micro" muted style={styles.aboutFooter}>
            klubcajovna.cz
          </ThemedText>
          </ScrollView>
        </View>
      </BlurModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: Spacing.sm, paddingBottom: Spacing.xxl, gap: Spacing.xl },
  header: {},
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  brandPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  sheetHeader: {
    height: 36,
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  sheetClose: {
    position: 'absolute',
    right: 0,
    top: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutContent: {
    paddingTop: 100,
  },
  aboutPara: {
    marginTop: Spacing.md,
    lineHeight: 22,
  },
  aboutSection: {
    marginTop: Spacing.xl,
    letterSpacing: 1.6,
    fontWeight: '700',
  },
  activities: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  activityRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  activityBody: {
    marginTop: 2,
    lineHeight: 18,
  },
  aboutFooter: {
    marginTop: Spacing.xl,
    textAlign: 'center',
    letterSpacing: 1,
  },
});
