import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import type { FlavorGroup, FlavorGroupId } from '@/components/shisha/ingredients';

type Props = {
  groups: FlavorGroup[];
  active: FlavorGroupId;
  onChange: (id: FlavorGroupId) => void;
};

export function GroupTabs({ groups, active, onChange }: Props) {
  const palette = useThemePalette();
  const [innerWidth, setInnerWidth] = useState(0);
  const tabWidth = innerWidth / groups.length;

  const activeIndex = groups.findIndex((g) => g.id === active);
  const indicatorX = useSharedValue(activeIndex * tabWidth);

  // sync when measurements change
  if (tabWidth > 0 && Math.abs(indicatorX.value - activeIndex * tabWidth) > 1) {
    indicatorX.value = withSpring(activeIndex * tabWidth, { damping: 18, stiffness: 240 });
  }

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const onInnerLayout = (e: LayoutChangeEvent) => {
    setInnerWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
      <View style={styles.inner} onLayout={onInnerLayout}>
        {tabWidth > 0 ? (
          <Animated.View
            style={[
              styles.indicator,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                width: tabWidth,
              },
              indicatorStyle,
            ]}
          />
        ) : null}
        {groups.map((g) => {
          const isActive = g.id === active;
          return (
            <Pressable
              key={g.id}
              onPress={() => {
                Haptics.selectionAsync();
                onChange(g.id);
              }}
              style={styles.tab}
            >
              <ThemedText
                variant="small"
                rounded
                muted={!isActive}
                style={{ fontWeight: isActive ? '700' : '500' }}
              >
                {g.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    padding: 4,
    height: 44,
  },
  inner: {
    flex: 1,
    flexDirection: 'row',
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
});
