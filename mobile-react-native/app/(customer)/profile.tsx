import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";

export default function ProfileScreen() {
  return (
    <ScreenContainer
      title="Profile"
      subtitle="Placeholder for future customer account details."
    >
      <AppCard>
        <AppText variant="title">Profile foundation</AppText>
        <AppText tone="muted">
          The current-user service is ready. This screen does not load profile data yet.
        </AppText>
      </AppCard>
    </ScreenContainer>
  );
}
