import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";
import { ROUTES } from "@/constants/routes";

export default function RegisterScreen() {
  const router = useRouter();

  return (
    <ScreenContainer
      title="Register"
      subtitle="Placeholder screen. Full customer registration UI is intentionally out of scope for this foundation task."
    >
      <AppCard>
        <AppText variant="title">Registration foundation</AppText>
        <AppText tone="muted">
          The typed register service is available, but this screen does not submit credentials yet.
        </AppText>
      </AppCard>

      <AppButton label="Back to login placeholder" onPress={() => router.push(ROUTES.LOGIN)} />
    </ScreenContainer>
  );
}
