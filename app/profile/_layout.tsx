import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="personal-info" />
      <Stack.Screen name="contact-info" />
      <Stack.Screen name="investment-account" />
      <Stack.Screen name="rm-details" />
      <Stack.Screen name="documents" />
      <Stack.Screen name="risk-profile/index" />
      <Stack.Screen name="risk-profile/[id]" />
      <Stack.Screen name="risk-profile/questionnaire" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="language" />
      <Stack.Screen name="change-password" />
      <Stack.Screen name="set-pin" />
      <Stack.Screen name="mandate/index" />
      <Stack.Screen name="mandate/add" />
    </Stack>
  );
}
