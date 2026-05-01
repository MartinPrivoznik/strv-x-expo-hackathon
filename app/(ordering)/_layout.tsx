import { Stack } from 'expo-router';

export default function OrderingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        fullScreenGestureEnabled: false,
        // Ordering wizards (shisha pager, tea pager) are portrait-only — the
        // gamified layouts assume a phone form factor.
        orientation: 'portrait',
      }}
    >
      <Stack.Screen
        name="shisha/index"
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen
        name="tea/index"
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
    </Stack>
  );
}
