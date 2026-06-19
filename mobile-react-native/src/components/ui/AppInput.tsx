import { StyleSheet, TextInput, type TextInputProps, View } from "react-native";

import { AppText } from "@/components/ui/AppText";

interface AppInputProps extends TextInputProps {
  error?: string;
  label?: string;
}

export function AppInput({ error, label, style, ...props }: AppInputProps) {
  return (
    <View style={styles.wrapper}>
      {label ? <AppText variant="caption">{label}</AppText> : null}
      <TextInput
        placeholderTextColor="#9ca3af"
        style={[styles.input, error ? styles.inputError : null, style]}
        {...props}
      />
      {error ? (
        <AppText tone="danger" variant="caption">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#ffffff",
    borderColor: "#e5e7eb",
    borderRadius: 12,
    borderWidth: 1,
    color: "#1f2937",
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  inputError: {
    borderColor: "#f04438",
  },
  wrapper: {
    gap: 6,
  },
});
