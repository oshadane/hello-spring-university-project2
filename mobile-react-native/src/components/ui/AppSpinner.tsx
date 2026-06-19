import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";

interface AppSpinnerProps {
  message?: string;
}

export function AppSpinner({ message }: AppSpinnerProps) {
  return (
    <View style={styles.wrapper}>
      <ActivityIndicator color="#7c2d12" />
      {message ? <AppText tone="muted">{message}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    gap: 10,
    justifyContent: "center",
    padding: 20,
  },
});
