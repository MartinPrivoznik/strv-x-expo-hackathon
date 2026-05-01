import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useOrder, type TeaMethod } from '@/store/order-store';

type Props = {
  /** Called immediately after a method is picked. */
  onContinue: () => void;
};

export function MethodStep({ onContinue }: Props) {
  const palette = useThemePalette();
  const { tea, setMethod } = useOrder();

  const choose = (method: TeaMethod) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMethod(method);
    // Slight delay lets the card's selected state paint before the page glides.
    setTimeout(onContinue, 80);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <ThemedText variant="title" serif>
            How do you want it brewed?
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Two paths. One ceremonial, one quick. Tap to begin.
          </ThemedText>
        </View>

        <Card
          onPress={() => choose('gongfu')}
          selected={tea.method === 'gongfu'}
          style={styles.methodCard}
        >
          <View style={[styles.icon, { backgroundColor: palette.surfaceAlt }]}>
            <MaterialCommunityIcons name="kettle" size={28} color={palette.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText variant="eyebrow" muted>
              Traditional
            </ThemedText>
            <ThemedText variant="subtitle" serif style={{ marginTop: 2 }}>
              Gong Fu
            </ThemedText>
            <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
              Small Yixing teapot, tea sea, multiple short steeps. The slow ritual.
            </ThemedText>
          </View>
        </Card>

        <Card
          onPress={() => choose('single')}
          selected={tea.method === 'single'}
          style={styles.methodCard}
        >
          <View style={[styles.icon, { backgroundColor: palette.surfaceAlt }]}>
            <MaterialCommunityIcons name="cup" size={28} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText variant="eyebrow" muted>
              Simple
            </ThemedText>
            <ThemedText variant="subtitle" serif style={{ marginTop: 2 }}>
              Single Brew
            </ThemedText>
            <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
              Glass teapot, one steep, served straight. Fast and clean.
            </ThemedText>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  intro: { marginBottom: Spacing.sm },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    minHeight: 120,
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
