import { Stack } from 'expo-router';

export default function SignupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="verify-email" />
      <Stack.Screen name="pan-details" />
      <Stack.Screen name="address-details" />
      <Stack.Screen name="bank-details" />
      <Stack.Screen name="fatca" />
      <Stack.Screen name="occupation" />
      <Stack.Screen name="nominee" />
      <Stack.Screen name="nominee-list" />
      <Stack.Screen name="signature" />
      <Stack.Screen name="success" />
    </Stack>
  );
}
