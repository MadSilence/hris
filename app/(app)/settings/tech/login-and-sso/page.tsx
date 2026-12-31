import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { LoginSsoContainer } from "@/components/modules/settings/modules/loginSso";

export default function LoginSsoSettingsPage() {
  return (
    <PageGate resource="SETTINGS.IDENTITY" action="MANAGE">
      <Suspense>
        <LoginSsoContainer />
      </Suspense>
    </PageGate>
  );
}
