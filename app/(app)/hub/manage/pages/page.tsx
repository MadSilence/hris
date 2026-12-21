import { HubManageGate, PagesContainer } from "@/components/modules/hub/manage";

export default function HubManagePagesPage() {
  return (
    <HubManageGate right="handbook">
      <PagesContainer />
    </HubManageGate>
  );
}
