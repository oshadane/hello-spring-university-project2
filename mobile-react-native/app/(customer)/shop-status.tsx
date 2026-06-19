import { useCallback, useEffect, useState } from "react";

import { ErrorMessage } from "@/components/feedback/ErrorMessage";
import { LoadingState } from "@/components/feedback/LoadingState";
import { ScreenContainer } from "@/components/layout/ScreenContainer";
import { AppBadge } from "@/components/ui/AppBadge";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { AppText } from "@/components/ui/AppText";
import { shopService } from "@/services/shopService";
import type { ShopStatus } from "@/types/shop";

function formatOperatingHours(status: ShopStatus) {
  if (!status.openTime && !status.closeTime) {
    return "Operating hours unavailable";
  }

  return `${status.openTime ?? "?"} - ${status.closeTime ?? "?"}${status.timezone ? ` (${status.timezone})` : ""}`;
}

export default function ShopStatusScreen() {
  const [status, setStatus] = useState<ShopStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShopStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const nextStatus = await shopService.getShopStatus();
      setStatus(nextStatus);
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : "Unable to load shop status.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShopStatus();
  }, [loadShopStatus]);

  return (
    <ScreenContainer
      title="Shop Status"
      subtitle="A small connection check against the Spring Boot public shop status endpoint."
    >
      {isLoading ? <LoadingState message="Checking shop status..." /> : null}

      {!isLoading && error ? (
        <ErrorMessage message={error} actionLabel="Try again" onAction={loadShopStatus} />
      ) : null}

      {!isLoading && !error && status ? (
        <AppCard>
          <AppBadge label={status.open ? "Open" : "Closed"} tone={status.open ? "success" : "neutral"} />
          <AppText variant="title">{status.open ? "The shop is open" : "The shop is closed"}</AppText>
          <AppText tone="muted">{status.message || "No shop message is available."}</AppText>
          <AppText>{formatOperatingHours(status)}</AppText>
          {status.contactNumber ? <AppText tone="muted">Contact: {status.contactNumber}</AppText> : null}
          {status.address ? <AppText tone="muted">Address: {status.address}</AppText> : null}
          <AppButton label="Refresh" variant="outline" onPress={loadShopStatus} />
        </AppCard>
      ) : null}
    </ScreenContainer>
  );
}
