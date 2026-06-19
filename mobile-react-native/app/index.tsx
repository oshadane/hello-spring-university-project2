import { useRouter } from "expo-router";

import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { ROUTES } from "@/constants/routes";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer
      title="Hello Spring"
      subtitle="Mobile foundation for the customer shopping and in-store experience."
    >
      <AppCard>
        <AppText variant="title">Customer mobile app foundation</AppText>
        <AppText tone="muted">
          Login, shop status, QR scanning, favorites, appointments, and product flows can be added here without mixing concerns.
        </AppText>
      </AppCard>

      <AppButton label="Login placeholder" onPress={() => router.push(ROUTES.LOGIN)} />
      <AppButton label="Register placeholder" variant="outline" onPress={() => router.push(ROUTES.REGISTER)} />
      <AppButton label="Check shop status" variant="secondary" onPress={() => router.push(ROUTES.SHOP_STATUS)} />
    </ScreenContainer>
  );
}
