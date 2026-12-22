import { PageGate } from "@/components/auth/PageGate";
import RolesContainer from "@/components/modules/settings/modules/roles/list/RolesContainer";

export default function RolesSettingsPage() {
  return (
    <PageGate resource="ROLES.ROLE" action="VIEW">
      <RolesContainer />
    </PageGate>
  );
}
