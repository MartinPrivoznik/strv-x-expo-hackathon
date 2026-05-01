import { Stack } from 'expo-router';

export default function AccessLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        gestureEnabled: true,
        fullScreenGestureEnabled: false,
        // Customer-facing screens are designed for a phone held by a guest at
        // their table — keep them locked to portrait even on iPad.
        orientation: 'portrait',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="home" />
    </Stack>
  );
}
