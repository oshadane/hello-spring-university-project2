import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#fffaf6" },
          headerShadowVisible: false,
          headerTitleStyle: { color: "#1f2937", fontWeight: "700" },
          contentStyle: { backgroundColor: "#fffaf6" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Hello Spring" }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(customer)" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
