import { Stack } from 'expo-router';

export default function SIPsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="step-up/[id]" />
      <Stack.Screen name="cancelled" />
      <Stack.Screen name="cancel-reason/[id]" />
    </Stack>
  );
}
