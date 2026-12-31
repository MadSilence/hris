import { Suspense } from "react";
import { HubManageGate, PagesContainer } from "@/components/modules/hub/manage";

export default function HubManagePagesPage() {
  return (
    <HubManageGate right="handbook">
      {/* `useSearchParams` (`?mustRead=1`) needs a Suspense boundary under the App Router. */}
      <Suspense fallback={null}>
        <PagesContainer />
      </Suspense>
    </HubManageGate>
  );
}
