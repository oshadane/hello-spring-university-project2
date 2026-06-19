import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";

interface ScreenContainerProps extends PropsWithChildren {
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
  subtitle?: string;
  title?: string;
}

export function ScreenContainer({ children, contentStyle, scroll, subtitle, title }: ScreenContainerProps) {
  return (
    <AppScreen scroll={scroll} contentStyle={contentStyle}>
      {title || subtitle ? (
        <View style={styles.header}>
          {title ? <AppText variant="heading">{title}</AppText> : null}
          {subtitle ? <AppText tone="muted">{subtitle}</AppText> : null}
        </View>
      ) : null}
      {children}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
});
