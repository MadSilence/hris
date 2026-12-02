import { FC } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { LifecycleTemplatesContainer } from "@/components/modules/lifecycle/templates/LifecycleTemplatesContainer";

const OffboardingTemplatesSettingsPage: FC = () => (
  <PageGate resource="PEOPLE.LIFECYCLE_TEMPLATES" action="VIEW">
    <div>
      <LifecycleTemplatesContainer type="OFFBOARDING"/>
    </div>
  </PageGate>
);

export default OffboardingTemplatesSettingsPage;
