import { Stack } from 'expo-router';

export default function CalculatorsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="mutual-fund" />
      <Stack.Screen name="goal" />
      <Stack.Screen name="fixed-deposit" />
      <Stack.Screen name="swp" />
      <Stack.Screen name="stp" />
      <Stack.Screen name="reverse-emi" />
    </Stack>
  );
}
