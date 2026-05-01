import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { type OrdersFilter } from '@/lib/firestore';

const FILTERS: { key: OrdersFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
];

type FilterTabsProps = {
  value: OrdersFilter;
  onChange: (next: OrdersFilter) => void;
};

export function FilterTabs({ value, onChange }: FilterTabsProps) {
  const palette = useThemePalette();

  return (
    <View style={[styles.container, { backgroundColor: palette.surfaceMuted }]}>
      {FILTERS.map((f) => {
        const active = f.key === value;
        return (
          <Pressable
            key={f.key}
            onPress={() => {
              if (active) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(f.key);
            }}
            style={[styles.tab, active && { backgroundColor: palette.surface }]}
          >
            <ThemedText
              variant="small"
              rounded
              color={active ? palette.text : palette.textMuted}
              style={styles.tabText}
            >
              {f.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.pill,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    borderRadius: Radius.pill,
  },
  tabText: {
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
