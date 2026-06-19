import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

type BadgeTone = "danger" | "neutral" | "success" | "warning";

interface AppBadgeProps {
  label: string;
  style?: StyleProp<ViewStyle>;
  tone?: BadgeTone;
}

export function AppBadge({ label, style, tone = "neutral" }: AppBadgeProps) {
  return (
    <View style={[styles.base, styles[tone], style]}>
      <Text style={[styles.label, styles[`${tone}Label`]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  danger: {
    backgroundColor: "#fee4e2",
  },
  dangerLabel: {
    color: "#b42318",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
  },
  neutral: {
    backgroundColor: "#f3f4f6",
  },
  neutralLabel: {
    color: "#374151",
  },
  success: {
    backgroundColor: "#dcfce7",
  },
  successLabel: {
    color: "#047857",
  },
  warning: {
    backgroundColor: "#fef3c7",
  },
  warningLabel: {
    color: "#92400e",
  },
});
