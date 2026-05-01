import { Redirect, Stack, usePathname } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function AdminLayout() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  const onLogin = pathname === '/(admin)/login' || pathname.endsWith('/login');

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: palette.background,
        }}
      >
        <ActivityIndicator color={palette.primary} />
      </View>
    );
  }

  if (!user && !onLogin) return <Redirect href="/(admin)/login" />;
  if (user && onLogin) return <Redirect href="/(admin)/orders" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        fullScreenGestureEnabled: false,
        // Staff use the admin panel in landscape on iPad — let the device
        // rotate freely. iPhone admin still works in either orientation.
        orientation: 'all',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen
        name="orders"
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen name="order/[id]" />
    </Stack>
  );
}
