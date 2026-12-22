"use client";

import { showError } from "@/lib/errors/errorToast";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { TimeOffPoliciesSettingsComponent } from "../TimeOffPoliciesSettingsComponent";
import { useLeaveType } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveType";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { ActivateRestoredPolicyModal } from "../modals/ActivateRestoredPolicyModal";
import { ArchiveTimeOffPolicyModal } from "../modals/ArchiveTimeOffPolicyModal";
import { DeleteTimeOffPolicyModal } from "../modals/DeleteTimeOffPolicyModal";
import { DuplicateTimeOffPolicyModal } from "../modals/DuplicateTimeOffPolicyModal";
import { messageForError } from "@/lib/errors/errorMessages";
import {
  PolicyWizardModal,
  buildAccrualRequest,
  buildApprovalRequest,
  buildRestrictionsRequest,
  buildUpdatePolicyRequest,
  buildCreatePolicyRequest,
  buildEditRulesRequest,
  buildEligibilityRequest,
  buildRequestRulesRequest,
  buildTenureRulesRequest,
  type PolicyWizardValues,
} from "../wizard";

import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useSaveTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useSaveTimeOffPolicy";
import { useDuplicateTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useDuplicateTimeOffPolicy";
import { useCreateTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useCreateTimeOffPolicy";
import { useActivateTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useActivateTimeOffPolicy";
import { useHoldPolicyArchive } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useHoldPolicyArchive";
import { useUnarchiveTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useUnarchiveTimeOffPolicy";
import { useRestoreAsking } from "@/components/modules/archive";
import { useDeleteTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useDeleteTimeOffPolicy";

import type { TimeOffPolicy } from "@/models/timeOff";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";

type Props = {
  leaveTypeId?: string;
  title?: string;
  backHref?: string;
};

export default function TimeOffPoliciesSettingsContainer({
  leaveTypeId,
  title,
  backHref,
}: Props = {}) {
  const router = useRouter();
  const { data: policies, isLoading, error } = useTimeOffPolicies();

  const visiblePolicies = leaveTypeId
    ? (policies ?? []).filter((p) => p.leaveTypeId === leaveTypeId)
    : (policies ?? []);

  const createMutation = useCreateTimeOffPolicy();
  const duplicateMutation = useDuplicateTimeOffPolicy();
  const saveMutation = useSaveTimeOffPolicy();
  const activateMutation = useActivateTimeOffPolicy();
  const policyArchive = useHoldPolicyArchive();
  const unarchiveMutation = useUnarchiveTimeOffPolicy();
  const policyRestore = useRestoreAsking({
    resource: "time-off/policies",
    restore: (id) => unarchiveMutation.mutateAsync({ id }),
  });
  const [duplicating, setDuplicating] = useState<TimeOffPolicy | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<TimeOffPolicy | null>(null);
  const [restoredTarget, setRestoredTarget] = useState<TimeOffPolicy | null>(null);
  const deleteMutation = useDeleteTimeOffPolicy();
  const { data: leaveType } = useLeaveType(leaveTypeId ?? "");
  // Why somebody is ill is nobody's business but theirs, their manager's and HR's.
  const startValues = useMemo(
    () => (leaveType?.category === LeaveTypeCategory.Sick ? { hiddenFromEmployees: true } : undefined),
    [leaveType?.category],
  );

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deletingPolicy, setDeletingPolicy] = useState<TimeOffPolicy | null>(null);
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} />;

  const handleCreate = async (values: PolicyWizardValues, activate: boolean) => {
    const res = await createMutation.mutateAsync(
      buildCreatePolicyRequest(values, leaveTypeId ?? "", activate),
    );

    const policyId = res.data?.id;
    if (policyId) {
      // Sub-resources are keyed by policyId, so they are saved after the create, in one call and one transaction.
      await saveMutation.mutateAsync({
        id: policyId,
        policy: buildUpdatePolicyRequest(values),
        requestRules: buildRequestRulesRequest(values),
        editRules: buildEditRulesRequest(values),
        eligibility: buildEligibilityRequest(values),
        accrual: buildAccrualRequest(values),
        restrictions: buildRestrictionsRequest(values),
        tenureRules: buildTenureRulesRequest(values),
        approval: buildApprovalRequest(values),
      });
    }

    setIsCreateModalOpen(false);
  };

  const handleOpen = (policy: TimeOffPolicy) => {
    const base = leaveTypeId ?? policy.leaveTypeId;
    router.push(`/settings/time/leave-type/${base}/policies/${policy.id}`);
  };

  const handleActivate = (policy: TimeOffPolicy) => {
    if (policy.restored) {
      setRestoredTarget(policy);
      return;
    }
    activateMutation.mutateAsync({ id: policy.id }).catch(showError);
  };

  /** Archive confirms, and also offers undo: the dialog answers "did you mean to", the undo "I was wrong". */
  const confirmArchive = async () => {
    if (!archiveTarget) return;
    if (await policyArchive.archive(archiveTarget)) setArchiveTarget(null);
  };

  const handleDelete = async () => {
    if (!deletingPolicy) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingPolicy.id });
      setDeletingPolicy(null);
    } catch {
      // Only a draft can be deleted; the refusal is read in the dialog, which stays open.
      return;
    }
  };

  /** Copies the policy as a draft under a proposed name; a refusal (name taken) stays beside the field. */
  const handleDuplicate = (policy: TimeOffPolicy) => {
    setDuplicateError(null);
    setDuplicating(policy);
  };

  const confirmDuplicate = async (name: string) => {
    if (!duplicating) return;
    setDuplicateError(null);
    try {
      await duplicateMutation.mutateAsync({ id: duplicating.id, name });
      setDuplicating(null);
    } catch (error) {
      setDuplicateError(messageForError(error));
    }
  };

  return (
    <>
      <TimeOffPoliciesSettingsComponent
        policies={visiblePolicies}
        isLoading={isLoading}
        title={title}
        backHref={backHref}
        onCreateAction={() => setIsCreateModalOpen(true)}
        onOpenAction={handleOpen}
        onActivateAction={handleActivate}
        onArchiveAction={setArchiveTarget}
        onUnarchiveAction={(policy) => void policyRestore.start(policy)}
        onDeleteAction={(policy) => setDeletingPolicy(policy)}
        onDuplicateAction={handleDuplicate}
      />

      <PolicyWizardModal
        isOpen={isCreateModalOpen}
        isLoading={createMutation.isPending}
        mode="create"
        leaveTypeName={title}
        startValues={startValues}
        onSubmitAction={handleCreate}
        onCancelAction={() => setIsCreateModalOpen(false)}
      />

      <ActivateRestoredPolicyModal
        policy={restoredTarget}
        isLoading={activateMutation.isPending}
        onActivate={(resume) => activateMutation.mutateAsync({ id: restoredTarget?.id ?? "", resume })}
        onClose={() => setRestoredTarget(null)}
      />

      <DeleteTimeOffPolicyModal
        isOpen={deletingPolicy !== null}
        isLoading={deleteMutation.isPending}
        policy={deletingPolicy}
        errorMessage={deleteMutation.error ? messageForError(deleteMutation.error) : null}
        onConfirmAction={handleDelete}
        onRequestCloseAction={() => {
          setDeletingPolicy(null);
          deleteMutation.reset();
        }}
      />
      {policyRestore.dialog}

      <ArchiveTimeOffPolicyModal
        policy={archiveTarget}
        isLoading={policyArchive.isPending}
        errorMessage={policyArchive.errorMessage}
        onConfirmAction={confirmArchive}
        onCancelAction={() => {
          setArchiveTarget(null);
          policyArchive.reset();
        }}
      />

      <DuplicateTimeOffPolicyModal
        isOpen={duplicating !== null}
        isLoading={duplicateMutation.isPending}
        sourceName={duplicating?.name}
        takenNames={(policies ?? []).filter((p) => p.leaveTypeId === duplicating?.leaveTypeId).map((p) => p.name)}
        errorMessage={duplicateError}
        onCancelAction={() => setDuplicating(null)}
        onConfirmAction={(name) => void confirmDuplicate(name)}
      />
    </>
  );
}
