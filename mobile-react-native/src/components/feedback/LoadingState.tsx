import { AppCard } from "@/components/ui/AppCard";
import { AppSpinner } from "@/components/ui/AppSpinner";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Loading..." }: LoadingStateProps) {
  return (
    <AppCard>
      <AppSpinner message={message} />
    </AppCard>
  );
}
