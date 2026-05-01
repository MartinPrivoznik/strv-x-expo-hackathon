import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { type Premix, premixHighlights } from '@/components/shisha/premixes';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';

type Props = {
  premix: Premix;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PremixTile({ premix, active, disabled, onPress }: Props) {
  const palette = useThemePalette();
  const press = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.02 }],
  }));

  const highlights = premixHighlights(premix);

  return (
    <AnimatedPressable
      onPressIn={() => { press.value = withTiming(1, { duration: 80 }); }}
      onPressOut={() => { press.value = withSpring(0, { damping: 12, stiffness: 220 }); }}
      onPress={() => {
        if (disabled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: active ? palette.accent : palette.border,
          borderWidth: active ? 2 : 1,
          opacity: disabled ? 0.45 : 1,
        },
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <ThemedText variant="body" rounded style={styles.name} numberOfLines={1}>
            {premix.name}
          </ThemedText>
          <ThemedText variant="micro" muted numberOfLines={2} style={{ marginTop: 2 }}>
            {premix.description}
          </ThemedText>
        </View>
      </View>

      {/* Color swatches stacked horizontally — show ingredient breakdown */}
      <View style={styles.swatchRow}>
        {highlights.map((h, i) => (
          <View
            key={`${h.id}-${i}`}
            style={[
              styles.swatchBar,
              {
                backgroundColor: h.color,
                flex: h.count,
              },
            ]}
          />
        ))}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  name: {
    fontWeight: '700',
  },
  swatchRow: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  swatchBar: {
    height: '100%',
  },
});
