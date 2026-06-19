import type { PropsWithChildren } from "react";
import { StyleSheet, Text, type StyleProp, type TextStyle } from "react-native";

type TextTone = "default" | "muted" | "danger" | "success";
type TextVariant = "body" | "caption" | "heading" | "title";

interface AppTextProps extends PropsWithChildren {
  style?: StyleProp<TextStyle>;
  tone?: TextTone;
  variant?: TextVariant;
}

export function AppText({ children, style, tone = "default", variant = "body" }: AppTextProps) {
  return <Text style={[styles.base, styles[variant], styles[tone], style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  base: {
    color: "#1f2937",
    lineHeight: 22,
  },
  body: {
    fontSize: 16,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
  danger: {
    color: "#b42318",
  },
  default: {
    color: "#1f2937",
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34,
  },
  muted: {
    color: "#6b7280",
  },
  success: {
    color: "#047857",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 26,
  },
});
