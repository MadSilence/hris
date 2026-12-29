import { TimeOffMain } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/TimeOffMain";
import { BusyTimesPage } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/components/BusyTimesPage";
import { PageGate } from "@/components/auth/PageGate";

export default async function LeaveTypesPage({ searchParams }: { searchParams: Promise<{ tab?: string; category?: string; draft?: string }> }) {
  const { tab, category, draft } = await searchParams;
  return (
    <PageGate resource="PEOPLE.TIME_OFF_POLICIES" action="VIEW">
      {tab === "busy" ? <BusyTimesPage /> : <TimeOffMain category={category} draft={draft} />}
    </PageGate>
  );
}
