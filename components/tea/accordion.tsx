import { type ReactNode, useState } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, UIManager, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type AccordionProps = {
  title: string;
  subtitle?: string;
  initialOpen?: boolean;
  children: ReactNode;
};

export function Accordion({ title, subtitle, initialOpen = false, children }: AccordionProps) {
  const [open, setOpen] = useState(initialOpen);
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const rotate = useSharedValue(initialOpen ? 1 : 0);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value * 180}deg` }],
  }));

  const toggle = () => {
    haptics.light();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    rotate.value = withTiming(open ? 0 : 1, { duration: 220 });
    setOpen((v) => !v);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <Pressable
        onPress={toggle}
        android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
        style={styles.header}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText style={styles.title}>{title}</ThemedText>
          {subtitle ? (
            <ThemedText style={[styles.subtitle, { color: palette.textMuted }]}>
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
        <Animated.View style={chevronStyle}>
          <IconSymbol name="chevron.down" size={22} color={palette.text} />
        </Animated.View>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
});
