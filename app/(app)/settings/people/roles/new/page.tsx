import { PageGate } from "@/components/auth/PageGate";
import NewRoleContainer from "@/components/modules/settings/modules/roles/page/NewRoleContainer";

export default function NewRolePage() {
  return (
    <PageGate resource="ROLES.ROLE" action="EDIT">
      <NewRoleContainer />
    </PageGate>
  );
}
