import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { SubscriptionContainer } from "@/components/modules/demo";

export default function SubscriptionSettingsPage() {
  return (
    <PageGate resource="SETTINGS.BILLING" action="MANAGE">
      <Suspense>
        <SubscriptionContainer />
      </Suspense>
    </PageGate>
  );
}
