import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

export default function TeaMethodScreen() {
  const palette = useThemePalette();
  const router = useRouter();
  const { tea, setMethod } = useOrder();

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader step={1} totalSteps={4} eyebrow="Tea · Step 1 of 4" />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" serif>
            How do you want it brewed?
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Two paths. One ceremonial, one quick.
          </ThemedText>
        </View>

        <Card
          onPress={() => setMethod('gongfu')}
          selected={tea.method === 'gongfu'}
          style={styles.methodCard}
        >
          <View style={[styles.icon, { backgroundColor: palette.surfaceAlt }]}>
            <MaterialCommunityIcons name="kettle" size={28} color={palette.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText variant="eyebrow" muted>Traditional</ThemedText>
            <ThemedText variant="subtitle" serif style={{ marginTop: 2 }}>
              Gong Fu
            </ThemedText>
            <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
              Small Yixing teapot, tea sea, multiple short steeps. The slow ritual.
            </ThemedText>
          </View>
        </Card>

        <Card
          onPress={() => setMethod('single')}
          selected={tea.method === 'single'}
          style={styles.methodCard}
        >
          <View style={[styles.icon, { backgroundColor: palette.surfaceAlt }]}>
            <MaterialCommunityIcons name="cup" size={28} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText variant="eyebrow" muted>Simple</ThemedText>
            <ThemedText variant="subtitle" serif style={{ marginTop: 2 }}>
              Single Brew
            </ThemedText>
            <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
              Glass teapot, one steep, served straight. Fast and clean.
            </ThemedText>
          </View>
        </Card>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
        <Button
          label="Pick your tea"
          onPress={() => router.push('/(ordering)/tea/select')}
          disabled={!tea.method}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxxl, gap: Spacing.lg },
  intro: { marginBottom: Spacing.sm },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    minHeight: 120,
  },
  icon: {
    width: 60, height: 60, borderRadius: Radius.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
