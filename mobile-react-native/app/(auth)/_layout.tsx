import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#fffaf6" },
        headerShadowVisible: false,
        headerTitleStyle: { color: "#1f2937", fontWeight: "700" },
        contentStyle: { backgroundColor: "#fffaf6" },
      }}
    >
      <Stack.Screen name="login" options={{ title: "Login" }} />
      <Stack.Screen name="register" options={{ title: "Register" }} />
    </Stack>
  );
}
