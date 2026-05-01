import { Linking, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Button } from '../ui/button';

type PermissionPromptProps = {
  title: string;
  body: string;
  cta?: string;
  onRetry?: () => void;
};

export function PermissionPrompt({
  title,
  body,
  cta = 'Open Settings',
  onRetry,
}: PermissionPromptProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.body, { color: palette.textMuted }]}>{body}</Text>
      <View style={styles.actions}>
        {onRetry && (
          <Button label="Try again" variant="secondary" onPress={onRetry} />
        )}
        <Button label={cta} onPress={() => Linking.openSettings()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxl,
    gap: Spacing.lg,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
  },
  body: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  actions: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
});
