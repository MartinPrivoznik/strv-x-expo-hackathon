import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { type TeaPrep, type Teaware } from '@/lib/firestore';

type TeaTrayProps = {
  prep: TeaPrep;
  teaName: string;
  teaware: Teaware | null;
  temperatureC: number;
};

const POT_LABEL: Record<TeaPrep, string> = {
  gongfu: 'Yixing',
  single: 'Glass',
};

const TEAWARE_EMOJI: Record<Teaware, string> = {
  glass: '🥃',
  clay: '🍶',
  decorated: '🏺',
};

export function TeaTray({ prep, teaName, teaware, temperatureC }: TeaTrayProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const leaf = useSharedValue(-30);
  const leafOpacity = useSharedValue(0);
  const steam = useSharedValue(0);

  useEffect(() => {
    leaf.value = -30;
    leafOpacity.value = 0;
    leaf.value = withSequence(
      withSpring(40, { damping: 6, stiffness: 90 }),
      withSpring(36, { damping: 12, stiffness: 220 }),
    );
    leafOpacity.value = withTiming(1, { duration: 320 });
  }, [teaName, leaf, leafOpacity]);

  useEffect(() => {
    const intensity = (temperatureC - 60) / 40;
    steam.value = withDelay(
      120,
      withTiming(Math.max(0, Math.min(1, intensity)), { duration: 600 }),
    );
  }, [temperatureC, steam]);

  const leafStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: leaf.value }],
    opacity: leafOpacity.value,
  }));

  const steamStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + steam.value * 0.5,
    transform: [
      { translateY: -10 - steam.value * 14 },
      { scale: 0.85 + steam.value * 0.4 },
    ],
  }));

  return (
    <View style={[styles.tray, { backgroundColor: palette.surfaceMuted, borderColor: palette.border }]}>
      <View style={styles.row}>
        {/* Tea pot side */}
        <View style={styles.column}>
          <Animated.View style={[styles.steam, { backgroundColor: palette.text }, steamStyle]} />
          <View
            style={[
              styles.pot,
              {
                backgroundColor: prep === 'gongfu' ? palette.danger : palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={styles.potEmoji}>{prep === 'gongfu' ? '🫖' : '🫖'}</Text>
            <View style={[styles.potLabel, { backgroundColor: palette.background }]}>
              <Text style={[styles.potLabelText, { color: palette.text }]}>
                {POT_LABEL[prep]}
              </Text>
            </View>
          </View>
        </View>

        {/* Leaves dish + teaware */}
        <View style={styles.column}>
          <Animated.View
            style={[
              styles.dish,
              { backgroundColor: palette.background, borderColor: palette.border },
              leafStyle,
            ]}
          >
            <Text style={styles.leafEmoji}>🍃</Text>
            <Text style={[styles.dishText, { color: palette.textMuted }]} numberOfLines={1}>
              {teaName}
            </Text>
          </Animated.View>
          {teaware ? (
            <View
              style={[
                styles.teaware,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text style={styles.teawareEmoji}>{TEAWARE_EMOJI[teaware]}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.tempBar}>
        <Text style={[styles.tempText, { color: palette.textMuted }]}>
          {temperatureC}°C
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tray: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.lg,
    minHeight: 220,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    flex: 1,
  },
  column: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  steam: {
    width: 24,
    height: 24,
    borderRadius: 12,
    opacity: 0.25,
  },
  pot: {
    width: 96,
    height: 96,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  potEmoji: {
    fontSize: 56,
  },
  potLabel: {
    position: 'absolute',
    bottom: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  potLabelText: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  dish: {
    width: 130,
    height: 70,
    borderRadius: 35,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  leafEmoji: {
    fontSize: 22,
  },
  dishText: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  teaware: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teawareEmoji: {
    fontSize: 28,
  },
  tempBar: {
    alignSelf: 'flex-end',
    marginTop: Spacing.md,
  },
  tempText: {
    fontFamily: Fonts.mono,
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
