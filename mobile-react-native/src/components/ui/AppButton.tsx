import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";

type ButtonVariant = "ghost" | "outline" | "primary" | "secondary";

interface AppButtonProps {
  disabled?: boolean;
  label: string;
  loading?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: ButtonVariant;
}

export function AppButton({ disabled, label, loading, onPress, style, variant = "primary" }: AppButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === "primary" ? "#ffffff" : "#7c2d12"} /> : null}
      <Text style={[styles.label, variant === "primary" ? styles.primaryLabel : styles.defaultLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 16,
  },
  defaultLabel: {
    color: "#7c2d12",
  },
  disabled: {
    opacity: 0.55,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
  },
  outline: {
    backgroundColor: "#ffffff",
    borderColor: "#fed7aa",
  },
  pressed: {
    opacity: 0.8,
  },
  primary: {
    backgroundColor: "#7c2d12",
    borderColor: "#7c2d12",
  },
  primaryLabel: {
    color: "#ffffff",
  },
  secondary: {
    backgroundColor: "#ffedd5",
    borderColor: "#fed7aa",
  },
});
