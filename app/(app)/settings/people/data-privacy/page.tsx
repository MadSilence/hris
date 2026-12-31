import { PageGate } from "@/components/auth/PageGate";
import { LeaverRetentionSettings } from "@/components/modules/settings/modules/dataPrivacy";

export default function DataPrivacySettingsPage() {
  return (
    <PageGate resource="SETTINGS.GENERAL" action="VIEW">
      <LeaverRetentionSettings />
    </PageGate>
  );
}
