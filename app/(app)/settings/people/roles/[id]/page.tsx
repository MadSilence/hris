import { PageGate } from "@/components/auth/PageGate";
import RolePageContainer from "@/components/modules/settings/modules/roles/page/RolePageContainer";

export default async function RolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PageGate resource="ROLES.ROLE" action="VIEW">
      <RolePageContainer roleId={id} />
    </PageGate>
  );
}
