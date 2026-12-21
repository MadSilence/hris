"use client";

import { Skeleton } from "@/components/desact/skeleton";
import { FC, ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import type { TimeOffGrantChoice, TimeOffLeftoverCarryover } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { AssignGrantField, AssignMoveField } from "../GrantChoiceField";
import { PolicyAssignmentWarning } from "./PolicyAssignmentWarning";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { useCanAccess } from "@/components/auth/useAccess";

import { useTimeOffPolicyAssignments } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments";
import { useEndTimeOffPolicyAssignment } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useEndTimeOffPolicyAssignment";
import { getTimeOffPolicyAssignmentsQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useDateFormatter } from "@/lib/date";

type Props = {
  policyId: string;
  policyName: string;
  isArchived: boolean;
};

function AssignmentRow({
  assignment,
  onEnd,
  disabled,
}: {
  assignment: TimeOffPolicyAssignment;
  onEnd: (assignment: TimeOffPolicyAssignment) => void;
  disabled: boolean;
}) {
  // The person arrives with the assignment: no request per row.
  const t = useTranslations("timeOff");
  const formatDate = useDateFormatter();
  const name = assignment.person?.name ?? t("policies.assignments.unnamed");
  const from = formatDate(assignment.effectiveFrom, { style: "medium" });
  const to = formatDate(assignment.effectiveTo, { style: "medium" });

  return (
    <div className="group flex items-center justify-between gap-2 rounded-control py-1 pl-3 pr-1 hover:bg-subtle">
      <div className="flex min-w-0 items-center gap-3">
        <UserChip
          id={assignment.userId}
          name={name}
          avatarUrl={assignment.person?.avatarUrl}
        />
        <span className="hidden text-hint text-tertiary sm:inline">
          {assignment.effectiveTo
            ? t("policies.assignments.fromTo", { from, to })
            : t("policies.assignments.from", { from })}
        </span>
      </div>

      {/* Always visible: a hover-only control cannot be reached on touch. */}
      {!disabled && (
        <button
          type="button"
          onClick={() => onEnd(assignment)}
          aria-label={t("policies.assignments.end")}
          title={t("policies.assignments.end")}
          className="flex h-7 w-7 flex-none items-center justify-center rounded-tag text-tertiary transition hover:bg-mist hover:text-danger-text"
        >
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      )}
    </div>
  );
}

export const PolicyAssignmentsTab: FC<Props> = ({ policyId, policyName, isArchived }) => {
  const t = useTranslations("timeOff");
  // UX only: assigning and ending ask for EDIT, not the policy's own MANAGE.
  const canAssign = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT") && !isArchived;
  const [assignOpen, setAssignOpen] = useState(false);
  const [grant, setGrant] = useState<TimeOffGrantChoice | null>(null);
  const [move, setMove] = useState<TimeOffLeftoverCarryover | null>(null);
  /** The assignment whose ending is being confirmed. */
  const [ending, setEnding] = useState<TimeOffPolicyAssignment | null>(null);
  const [showEnded, setShowEnded] = useState(false);
  const [endError, setEndError] = useState<string | null>(null);
  /** Who was given the policy, by which rule or by hand, and when. */
  const [showHistory, setShowHistory] = useState(false);

  const { data: assignments, isLoading, error } = useTimeOffPolicyAssignments({ policyId });
  const endMutation = useEndTimeOffPolicyAssignment();

  // Active by default, with the ended ones one click away.
  const active = (assignments ?? []).filter(
    (a) => a.status === TimeOffPolicyAssignmentStatus.Active,
  );
  const ended = (assignments ?? []).filter(
    (a) => a.status !== TimeOffPolicyAssignmentStatus.Active,
  );
  const shown = showEnded ? [...active, ...ended] : active;

  const askEnd = (assignment: TimeOffPolicyAssignment) => {
    setEndError(null);
    setEnding(assignment);
  };

  // Ending is an Unassign, which confirms. The dialog stays open while it runs and fails, so a refusal
  // is written inside it.
  const handleEnd = async () => {
    if (!ending) return;
    setEndError(null);
    try {
      await endMutation.mutateAsync({ assignmentId: ending.id, policyId, effectiveTo: null });
      setEnding(null);
    } catch (error) {
      setEndError(messageForError(error));
    }
  };

  const endModal = (
    <ConfirmActionModal
      isOpen={ending !== null}
      title={t("policies.assignments.endTitle")}
      description={t("policies.assignments.endDescription", {
        name: ending?.person?.name ?? t("policies.assignments.thisPerson"),
        policy: policyName,
      })}
      confirmLabel={t("policies.assignments.end")}
      isLoading={endMutation.isPending}
      errorMessage={endError}
      onConfirmAction={handleEnd}
      onCancelAction={() => setEnding(null)}
    />
  );

  const openAssign = () => {
    setGrant(null);
    setMove(null);
    setAssignOpen(true);
  };

  const assignModal = (
    <AssignPeopleModal
      isOpen={assignOpen}
      onCloseAction={() => setAssignOpen(false)}
      basePath="/time-off/policies"
      assignableId={policyId}
      assignableName={policyName}
      kind="policy"
      semantics="add"
      temporal
      invalidateKeys={[getTimeOffPolicyAssignmentsQueryKey(policyId)]}
      renderSelectionWarning={(userIds, effectiveFrom) => (
        <>
          <AssignGrantField policyId={policyId} userIds={userIds} effectiveFrom={effectiveFrom} value={grant} onChange={setGrant} />
          <AssignMoveField policyId={policyId} userIds={userIds} effectiveFrom={effectiveFrom} value={move} onChange={setMove} />
          <PolicyAssignmentWarning policyId={policyId} userIds={userIds} effectiveFrom={effectiveFrom} />
        </>
      )}
      requestExtras={{ firstPeriodGrant: grant, moveLeftover: move }}
      currentHolderIds={active.map((a) => a.userId)}
    />
  );

  const assignButton = canAssign && (
    <Button type="button" size="sm" className="gap-1.5" onClick={openAssign}>
      <Icon icon={UserAdd01Icon} size="sm" />
      {t("policies.assignments.assign")}
    </Button>
  );

  // "Nobody" means nobody ever, not "nobody right now": with only ended assignments, the list and its
  // "Show N ended" toggle must still show.
  if (showHistory) {
    return (
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex flex-none items-center justify-end">
          <HistoryToggle showing={showHistory} onChange={setShowHistory} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AssignmentHistoryList assignableType="TIME_OFF_POLICY" assignableId={policyId} />
        </div>
      </div>
    );
  }

  // The modals sit at one place in the tree whichever branch draws the body, so switching branches
  // does not remount and reset an open Assign window.
  const withModals = (body: ReactNode) => (
    <>
      {body}
      {assignModal}
      {endModal}
    </>
  );

  if (!isLoading && !error && active.length === 0 && ended.length === 0) {
    return withModals(
      <EmptyState
        scene="people-s"
        title={t("policies.assignments.emptyTitle")}
        description={t("policies.assignments.emptyHint")}
        action={
          <div className="flex flex-col items-center gap-3">
            {assignButton}
            <HistoryToggle showing={showHistory} onChange={setShowHistory} />
          </div>
        }
      />,
    );
  }

  return withModals(
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-none items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {/* No count while loading: it would claim "0 people assigned". */}
          {isLoading ? (
            <Skeleton className="h-4 w-28" />
          ) : error ? null : (
            <p className="text-body text-tertiary">
              {t("policies.assignments.assignedCount", { count: active.length })}
            </p>
          )}
          {ended.length > 0 && (
            <Button type="button"
              variant="ghost"
              size="sm"
              className="text-hint text-tertiary"
              onClick={() => setShowEnded((v) => !v)}
            >
              {showEnded
                ? t("policies.assignments.hideEnded", { count: ended.length })
                : t("policies.assignments.showEnded", { count: ended.length })}
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <HistoryToggle showing={showHistory} onChange={setShowHistory} />
          {assignButton}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-2 px-1 py-2">
                <Skeleton className="h-6 w-6 flex-none rounded-pill" />
                <Skeleton className="h-3.5 w-32" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error} />
        ) : (
          <div className="flex flex-col">
            {shown.map((assignment) => (
              <AssignmentRow
                key={assignment.id}
                assignment={assignment}
                onEnd={askEnd}
                disabled={!canAssign || assignment.status !== TimeOffPolicyAssignmentStatus.Active}
              />
            ))}
          </div>
        )}
      </div>
    </div>,
  );
};
