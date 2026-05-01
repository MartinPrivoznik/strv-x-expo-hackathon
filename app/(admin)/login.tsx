import { FirebaseError } from 'firebase/app';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Toast } from '@/components/ui/toast';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { haptics } from '@/hooks/use-haptics';
import { signInAdmin } from '@/lib/auth';
import { registerAdminPushToken } from '@/lib/notifications';

function authErrorMessage(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/invalid-email':
        return 'That email looks malformed.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Email or password is incorrect.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Try again in a moment.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection.';
      default:
        return err.message;
    }
  }
  return err instanceof Error ? err.message : 'Login failed';
}

export default function AdminLoginScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const triggerShake = useCallback(() => {
    shake.value = withSequence(
      withTiming(-10, { duration: 60 }),
      withTiming(10, { duration: 60 }),
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
  }, [shake]);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      haptics.error();
      triggerShake();
      setError('Enter both email and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const user = await signInAdmin(email.trim(), password);
      haptics.success();
      await registerAdminPushToken(user.uid);
      // The (admin) layout will redirect to /orders once auth state propagates.
    } catch (err) {
      haptics.error();
      triggerShake();
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StepHeader title="Staff sign in" subtitle="Manage incoming orders." />

        <Animated.View
          style={[
            styles.card,
            shakeStyle,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={{ gap: Spacing.xs }}>
            <ThemedText style={[styles.label, { color: palette.textMuted }]}>
              Email
            </ThemedText>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              placeholder="staff@tearoom.com"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  color: palette.text,
                  backgroundColor: palette.surfaceMuted,
                  borderColor: palette.border,
                },
              ]}
            />
          </View>
          <View style={{ gap: Spacing.xs }}>
            <ThemedText style={[styles.label, { color: palette.textMuted }]}>
              Password
            </ThemedText>
            <TextInput
              autoCapitalize="none"
              autoComplete="password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  color: palette.text,
                  backgroundColor: palette.surfaceMuted,
                  borderColor: palette.border,
                },
              ]}
            />
          </View>

          <Button
            label="Sign in"
            size="lg"
            loading={submitting}
            hapticOnPress={null}
            onPress={onSubmit}
          />
        </Animated.View>

        <Toast
          visible={!!error}
          message={error ?? ''}
          variant="error"
          onDismiss={() => setError(null)}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.lg,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
    fontFamily: Fonts.sans,
  },
});
