import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { LifecyclePage } from "@/components/modules/lifecycle/page";

/** Sidebar › Lifecycle: the processes under way and the templates they start from. */
export default function ProcessesPage() {
  return (
    <PageGate
      anyOf={[
        { resource: "PEOPLE.LIFECYCLE_PROCESSES", action: "VIEW" },
        { resource: "PEOPLE.LIFECYCLE_TEMPLATES", action: "VIEW" },
      ]}
    >
      {/* The tab lives in the address; `useSearchParams` needs a Suspense boundary under the App Router. */}
      <Suspense fallback={null}>
        <LifecyclePage />
      </Suspense>
    </PageGate>
  );
}
