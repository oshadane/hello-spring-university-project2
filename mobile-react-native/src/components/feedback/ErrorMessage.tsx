import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";

interface ErrorMessageProps {
  actionLabel?: string;
  message: string;
  onAction?: () => void;
}

export function ErrorMessage({ actionLabel, message, onAction }: ErrorMessageProps) {
  return (
    <AppCard>
      <AppText variant="title" tone="danger">
        Something went wrong
      </AppText>
      <AppText tone="muted">{message}</AppText>
      {actionLabel && onAction ? <AppButton label={actionLabel} variant="outline" onPress={onAction} /> : null}
    </AppCard>
  );
}
