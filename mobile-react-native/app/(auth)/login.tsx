import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";
import { ROUTES } from "@/constants/routes";

export default function LoginScreen() {
  const router = useRouter();

  return (
    <ScreenContainer
      title="Login"
      subtitle="Placeholder screen. Full customer authentication UI will be added in a later mobile task."
    >
      <AppCard>
        <AppText variant="title">Customer login foundation</AppText>
        <AppText tone="muted">
          Auth service, token storage, and typed API helpers are ready for the future login form.
        </AppText>
      </AppCard>

      <AppButton label="Go to customer home placeholder" onPress={() => router.push(ROUTES.CUSTOMER_HOME)} />
      <AppButton label="Create account placeholder" variant="outline" onPress={() => router.push(ROUTES.REGISTER)} />
    </ScreenContainer>
  );
}
