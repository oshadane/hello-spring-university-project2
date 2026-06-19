import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";

interface EmptyStateProps {
  message?: string;
  title: string;
}

export function EmptyState({ message, title }: EmptyStateProps) {
  return (
    <AppCard>
      <AppText variant="title">{title}</AppText>
      {message ? <AppText tone="muted">{message}</AppText> : null}
    </AppCard>
  );
}
