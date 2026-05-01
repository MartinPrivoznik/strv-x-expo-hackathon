import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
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
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <View style={[styles.container, { backgroundColor: palette.surfaceMuted }]}>
      {FILTERS.map((f) => {
        const active = f.key === value;
        return (
          <Pressable
            key={f.key}
            onPress={() => {
              if (active) return;
              haptics.light();
              onChange(f.key);
            }}
            style={[
              styles.tab,
              active && { backgroundColor: palette.surface },
            ]}
          >
            <ThemedText
              style={[
                styles.tabText,
                { color: active ? palette.text : palette.textMuted },
              ]}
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
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
