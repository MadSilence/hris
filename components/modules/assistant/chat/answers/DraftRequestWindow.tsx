"use client";

import * as React from "react";
import type { ProposalEdit } from "@/api/modules/proposals/dto";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { RequestTimeOffFailed } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffFailed";
import { RequestTimeOffModal } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal";

/**
 * A drafted leave request opened in the ordinary request window, filled in with the draft. The window picks its
 * policy when it opens, so it waits for the balances rather than opening on an empty list.
 */
export const DraftRequestWindow: React.FC<{
  draft: Extract<ProposalEdit, { kind: "timeOffRequest" }>;
  onSent: (approverName: string | null) => void;
  onClose: () => void;
}> = ({ draft, onSent, onClose }) => {
  const { userId } = useCurrentUser();
  const balances = useEmployeeTimeOffBalancesByUser({ userId: draft.personId });
  const policies = useTimeOffPolicies();
  const policyMap = React.useMemo(() => new Map((policies.data ?? []).map((policy) => [policy.id, policy])), [policies.data]);
  const failure = (balances.isError && !balances.data && balances.error) || (policies.isError && !policies.data && policies.error);
  const retry = () => {
    if (balances.isError) void balances.refetch();
    if (policies.isError) void policies.refetch();
  };
  if (failure) return <RequestTimeOffFailed error={failure} onRetry={retry} onClose={onClose} />;
  if (!balances.data || !policies.data) return null;
  return (
    <RequestTimeOffModal
      isOpen
      userId={draft.personId}
      balances={balances.data}
      policyMap={policyMap}
      initialStartDate={draft.startDate}
      initialEndDate={draft.endDate}
      forName={draft.personId === userId ? undefined : (draft.personName ?? undefined)}
      draft={{
        assignmentId: draft.assignmentId,
        startPart: draft.startPart,
        endPart: draft.endPart,
        fromHour: draft.fromHour,
        toHour: draft.toHour,
        reason: draft.reason,
      }}
      onSentAction={onSent}
      onCloseAction={onClose}
    />
  );
};
