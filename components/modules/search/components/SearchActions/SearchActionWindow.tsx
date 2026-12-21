"use client";

import * as React from "react";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCanAccess } from "@/components/auth/useAccess";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { RequestTimeOffModal } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal";
import { AddPersonModal } from "@/components/modules/organization/components/AddPerson";
import { AddTaskDialog } from "@/components/modules/tasks/components/AddTaskDialog";
import { useInvalidateTasks } from "@/components/modules/tasks/hooks/useTasksQueries";
import { SendFormDialog } from "@/components/modules/forms/send";
import { StartProcessModal } from "@/components/modules/lifecycle/start/StartProcessModal";
import { displayName, givenName } from "@/models/user/personName";
import type { SearchActionId } from "@/components/modules/search/utils";

/** The window an action from search opens — the very one its button opens elsewhere, over whatever page is shown. */
export default function SearchActionWindow({ action, onClose }: { action: SearchActionId; onClose: () => void }) {
  switch (action) {
    case "requestTimeOff":
      return <RequestTimeOff onClose={onClose} />;
    case "addPerson":
      return <AddPersonModal open onCloseAction={onClose} />;
    case "addTask":
      return <AddTask onClose={onClose} />;
    case "sendForm":
      return <SendFormDialog open onOpenChange={(open) => !open && onClose()} form={null} />;
    case "startOnboarding":
      return <StartProcessModal open type="ONBOARDING" onCloseAction={onClose} />;
  }
}

function RequestTimeOff({ onClose }: { onClose: () => void }) {
  const { userId } = useCurrentUser();
  const balances = useEmployeeTimeOffBalancesByUser({ userId: userId ?? "" });
  const policies = useTimeOffPolicies();
  const policyMap = React.useMemo(() => new Map((policies.data ?? []).map((policy) => [policy.id, policy])), [policies.data]);
  // The window picks its policy as it opens, so it waits for the balances rather than opening on an empty list.
  if (!userId || !balances.data || !policies.data) return null;
  return <RequestTimeOffModal isOpen userId={userId} balances={balances.data} policyMap={policyMap} onCloseAction={onClose} />;
}

function AddTask({ onClose }: { onClose: () => void }) {
  const { user } = useCurrentUser();
  const invalidate = useInvalidateTasks();
  // Without anybody else's tasks, a task is one's own: the Tasks page's rule.
  const seesOthers = useCanAccess("PEOPLE.LIFECYCLE_PROCESSES", "VIEW");
  if (!user) return null;
  return (
    <AddTaskDialog
      open
      onClose={onClose}
      onAdded={() => void invalidate()}
      viewer={{ id: user.id, name: displayName(user), firstName: givenName(user), avatarUrl: user.avatarUrl }}
      own={!seesOthers}
    />
  );
}
