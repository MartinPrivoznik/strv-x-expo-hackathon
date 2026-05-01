import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Shadow } from '@/constants/theme';

export type AdminTab = 'tables' | 'live' | 'done';

const TABS: { key: AdminTab; label: string }[] = [
  { key: 'tables', label: 'Tables' },
  { key: 'live', label: 'Live' },
  { key: 'done', label: 'Done' },
];

const PAD = 4;

type Props = {
  value: AdminTab;
  onChange: (next: AdminTab) => void;
  /** 0..(TABS.length-1) shared value driving the sliding indicator. */
  progress?: SharedValue<number>;
};

export function AdminTabs({ value, onChange, progress }: Props) {
  const palette = useThemePalette();
  const [containerWidth, setContainerWidth] = useState(0);
  const tabWidth = containerWidth > 0 ? (containerWidth - PAD * 2) / TABS.length : 0;

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== containerWidth) setContainerWidth(w);
  };

  const indicatorStyle = useAnimatedStyle(() => {
    const fallback = TABS.findIndex((t) => t.key === value);
    const p = progress?.value ?? (fallback >= 0 ? fallback : 0);
    return {
      transform: [{ translateX: p * tabWidth }],
      width: tabWidth,
    };
  });

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.container,
        { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
      ]}
    >
      {tabWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            Shadow.sm,
            { backgroundColor: palette.surface },
            indicatorStyle,
          ]}
        />
      ) : null}

      {TABS.map((t) => {
        const isActive = t.key === value;
        return (
          <Pressable
            key={t.key}
            onPress={() => {
              if (isActive) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(t.key);
            }}
            style={styles.tab}
          >
            <ThemedText
              variant="small"
              rounded
              numberOfLines={1}
              color={isActive ? palette.text : palette.textMuted}
              style={[styles.tabText, isActive && { fontWeight: '700' }]}
            >
              {t.label}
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
    padding: PAD,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: PAD,
    left: PAD,
    bottom: PAD,
    borderRadius: Radius.pill,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  tabText: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
