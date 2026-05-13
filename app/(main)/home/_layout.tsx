import { Stack } from 'expo-router';

export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="all-funds" />
      <Stack.Screen name="fund/[id]" />
      <Stack.Screen name="invest/one-time/[id]" />
      <Stack.Screen name="invest/sip/[id]" />
    </Stack>
  );
}
