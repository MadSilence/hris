import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { LogsContainer } from "@/components/modules/settings/modules/logs/components/LogsContainer/LogsContainer";

export default function LogsSettingsPage() {
  return (
    <PageGate resource="SETTINGS.AUDIT_LOG" action="VIEW">
      {/* `useSearchParams` (the filters of a link) needs a Suspense boundary under the App Router. */}
      <Suspense fallback={null}>
        <LogsContainer />
      </Suspense>
    </PageGate>
  );
}
