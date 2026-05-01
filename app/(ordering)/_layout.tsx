import { Stack } from 'expo-router';

export default function OrderingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        fullScreenGestureEnabled: false,
      }}
    >
      <Stack.Screen
        name="shisha/index"
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen name="tea/method" />
      <Stack.Screen name="tea/select" />
      <Stack.Screen name="tea/setup" />
      <Stack.Screen name="tea/confirm" options={{ animation: 'fade' }} />
    </Stack>
  );
}
