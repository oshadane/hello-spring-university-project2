import { Stack } from "expo-router";

export default function CustomerLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#fffaf6" },
        headerShadowVisible: false,
        headerTitleStyle: { color: "#1f2937", fontWeight: "700" },
        contentStyle: { backgroundColor: "#fffaf6" },
      }}
    >
      <Stack.Screen name="home" options={{ title: "Home" }} />
      <Stack.Screen name="shop-status" options={{ title: "Shop Status" }} />
      <Stack.Screen name="profile" options={{ title: "Profile" }} />
    </Stack>
  );
}
