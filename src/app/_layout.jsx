import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signUp" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="qr-scanner" />
      <Stack.Screen name="scan-details" />
      <Stack.Screen name="scan-history" />
    </Stack>
  );
}
