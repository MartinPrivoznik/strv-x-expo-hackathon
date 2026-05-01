import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius } from '@/constants/theme';
import { type OrdersFilter } from '@/lib/firestore';

const FILTERS: { key: OrdersFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Done' },
];

type FilterTabsProps = {
  value: OrdersFilter;
  onChange: (next: OrdersFilter) => void;
};

export function FilterTabs({ value, onChange }: FilterTabsProps) {
  const palette = useThemePalette();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
      ]}
    >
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
            style={[
              styles.tab,
              active && {
                backgroundColor: palette.surface,
                shadowColor: '#000',
              },
            ]}
          >
            <ThemedText
              variant="micro"
              rounded
              numberOfLines={1}
              color={active ? palette.text : palette.textMuted}
              style={[styles.tabText, active && { fontWeight: '700' }]}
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
    borderWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    minHeight: 32,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 0,
  },
  tabText: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
