import type { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AppScreenProps extends PropsWithChildren {
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppScreen({ children, contentStyle, scroll = true, style }: AppScreenProps) {
  const content = scroll ? (
    <ScrollView contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fixedContent, contentStyle]}>{children}</View>
  );

  return <SafeAreaView style={[styles.container, style]}>{content}</SafeAreaView>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fffaf6",
  },
  content: {
    gap: 16,
    padding: 20,
  },
  fixedContent: {
    flex: 1,
  },
});
