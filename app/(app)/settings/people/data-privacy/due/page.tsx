import { PageGate } from "@/components/auth/PageGate";
import { DueForErasure } from "@/components/modules/settings/modules/dataPrivacy";

export default function DueForErasurePage() {
  return (
    <PageGate resource="PEOPLE.PROFILE" action="MANAGE">
      <DueForErasure />
    </PageGate>
  );
}
