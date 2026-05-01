import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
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

import { Button } from '@/components/ui/button';
import { Screen, useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Fonts, Radius, Spacing } from '@/constants/theme';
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
  const palette = useThemePalette();
  const router = useRouter();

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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      triggerShake();
      setError('Enter both email and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const user = await signInAdmin(email.trim(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await registerAdminPushToken(user.uid);
      // The (admin) layout will redirect to /orders once auth state propagates.
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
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
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            hitSlop={12}
            style={[styles.iconBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Ionicons name="chevron-back" size={20} color={palette.text} />
          </Pressable>
          <View style={{ flex: 1 }} />
        </View>

        <View style={styles.intro}>
          <ThemedText variant="eyebrow" muted>
            Staff
          </ThemedText>
          <ThemedText variant="display" rounded style={{ marginTop: Spacing.xs }}>
            Sign in
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.sm }}>
            Manage incoming orders.
          </ThemedText>
        </View>

        <Animated.View
          style={[
            styles.card,
            shakeStyle,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={{ gap: Spacing.xs }}>
            <ThemedText variant="eyebrow" muted>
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
            <ThemedText variant="eyebrow" muted>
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
            label={submitting ? 'Signing in…' : 'Sign in'}
            disabled={submitting}
            haptic={false}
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
  headerRow: {
    flexDirection: 'row',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  intro: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.lg,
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
