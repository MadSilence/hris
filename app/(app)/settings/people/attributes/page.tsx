import { PageGate } from "@/components/auth/PageGate";
import ProfileFieldsContainer from "@/components/modules/settings/modules/profileFields/ProfileFieldsContainer";

export default function ProfileFieldsPage() {
  return (
    <PageGate resource="PEOPLE.ATTRIBUTES" action="VIEW">
      <ProfileFieldsContainer />
    </PageGate>
  );
}
