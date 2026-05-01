import { Pressable, StyleSheet, Text } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { type Teaware } from '@/lib/firestore';

type TeawareCardProps = {
  teaware: Teaware;
  selected: boolean;
  onPress: () => void;
};

const META: Record<Teaware, { name: string; emoji: string; description: string }> = {
  glass: {
    name: 'Glass',
    emoji: '🥃',
    description: 'Modern, transparent. Watch the colour evolve.',
  },
  clay: {
    name: 'Clay',
    emoji: '🍶',
    description: 'Traditional and minimal. Holds heat well.',
  },
  decorated: {
    name: 'Decorated',
    emoji: '🏺',
    description: 'Ornamental Chinese-style cups.',
  },
};

export function TeawareCard({ teaware, selected, onPress }: TeawareCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const meta = META[teaware];

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: selected ? palette.primary : palette.border,
          borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      <Text style={styles.emoji}>{meta.emoji}</Text>
      <ThemedText style={styles.name}>{meta.name}</ThemedText>
      <ThemedText style={[styles.body, { color: palette.textMuted }]}>
        {meta.description}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    gap: 4,
  },
  emoji: { fontSize: 36, marginBottom: 4 },
  name: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  body: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});
