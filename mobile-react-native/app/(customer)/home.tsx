import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";
import { ROUTES } from "@/constants/routes";

export default function CustomerHomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer
      title="Customer Home"
      subtitle="Placeholder for the future customer mobile dashboard."
    >
      <AppCard>
        <AppText variant="title">Future customer features</AppText>
        <AppText tone="muted">
          Product browsing, QR scanning, favorites, appointments, and orders are intentionally not implemented yet.
        </AppText>
      </AppCard>

      <AppButton label="View shop status" onPress={() => router.push(ROUTES.SHOP_STATUS)} />
      <AppButton label="Profile placeholder" variant="outline" onPress={() => router.push(ROUTES.PROFILE)} />
    </ScreenContainer>
  );
}
