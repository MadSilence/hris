"use client";

import { Skeleton } from "@/components/desact/skeleton";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { useCanAccess } from "@/components/auth/useAccess";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, Delete02Icon, PencilEdit02Icon, PlayIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/desact/tabs";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";

import { PolicyOverview } from "./PolicyOverview";
import { PlannedChangeBanner } from "./PlannedChangeBanner";
import { PolicyAssignmentsTab } from "./PolicyAssignmentsTab";
import { DeleteTimeOffPolicyModal } from "../modals/DeleteTimeOffPolicyModal";
import {
  PolicyWizardModal,
  buildAccrualRequest,
  approvalStepChanged,
  plannedChangeToWizardValues,
  NO_CHOICES,
  buildApprovalRequest,
  buildRestrictionsRequest,
  buildEditRulesRequest,
  buildEligibilityRequest,
  buildRequestRulesRequest,
  buildTenureRulesRequest,
  buildUpdatePolicyRequest,
  policyToWizardValues,
  type PolicyChangeChoices,
  type PolicyWizardValues,
} from "../wizard";

import { useTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicy";
import { useSaveTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useSaveTimeOffPolicy";
import { usePlanTimeOffPolicyChange, useTimeOffPolicyPlannedChange } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyPlannedChange";
import { useActivateTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useActivateTimeOffPolicy";
import { useArchiveTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useArchiveTimeOffPolicy";
import { useDeleteTimeOffPolicy } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useDeleteTimeOffPolicy";
import { useTimeOffPolicyRequestRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyRequestRules/hooks/useTimeOffPolicyRequestRules";
import { useTimeOffPolicyEditRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyEditRules/hooks/useTimeOffPolicyEditRules";
import { useTimeOffPolicyApprovalSettings } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings";
import { useTimeOffPolicyEligibility } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyEligibility/hooks/useTimeOffPolicyEligibility";
import { useTimeOffPolicyEditImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyEditImpact";
import { useTimeOffPolicyRestrictions } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyRestrictions/hooks/useTimeOffPolicyRestrictions";
import { useTimeOffPolicyAccrual } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAccrual/hooks/useTimeOffPolicyAccrual";
import { useTimeOffPolicyTenureRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyTenureRules/hooks/useTimeOffPolicyTenureRules";
import { useLeaveType } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveType";

import { TimeOffPolicyStatus, type SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { ActivateRestoredPolicyModal } from "../modals/ActivateRestoredPolicyModal";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { StatusBadge, type EntityStatus } from "@/components/ui/StatusBadge";

type Props = {
  leaveTypeId: string;
  policyId: string;
};

const policyStatus = (status: TimeOffPolicyStatus): EntityStatus => {
  switch (status) {
    case TimeOffPolicyStatus.Active:
      return "active";
    case TimeOffPolicyStatus.Archived:
      return "archived";
    default:
      return "draft";
  }
};

export default function PolicyDetailContainer({ leaveTypeId, policyId }: Props) {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const listHref = `/settings/time/leave-type/${leaveTypeId}/policies`;

  const { data: policy, isLoading, error } = useTimeOffPolicy({ policyId });
  const { data: leaveType } = useLeaveType(leaveTypeId);

  const requestRulesQuery = useTimeOffPolicyRequestRules(policyId);
  const editRulesQuery = useTimeOffPolicyEditRules(policyId);
  const approvalQuery = useTimeOffPolicyApprovalSettings({ policyId });
  const eligibilityQuery = useTimeOffPolicyEligibility(policyId);
  const accrualQuery = useTimeOffPolicyAccrual(policyId);
  const restrictionsQuery = useTimeOffPolicyRestrictions(policyId);
  const tenureRulesQuery = useTimeOffPolicyTenureRules(policyId);

  // UX only, the right every write on this page asks for.
  const canManage = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "MANAGE");

  // One mutation for the whole policy; the per-section hooks remain for single-section screens.
  const saveMutation = useSaveTimeOffPolicy();
  const planMutation = usePlanTimeOffPolicyChange();
  const plannedQuery = useTimeOffPolicyPlannedChange(policyId);
  const planned = plannedQuery.data?.planned ?? null;
  const activateMutation = useActivateTimeOffPolicy();
  const archiveMutation = useArchiveTimeOffPolicy();
  const deleteMutation = useDeleteTimeOffPolicy();

  const [isEditOpen, setIsEditOpen] = useState(false);
  // Asked while the editor is open: the half days standing under a policy that stops taking them.
  const editImpactQuery = useTimeOffPolicyEditImpact(policyId, isEditOpen);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isActivateOpen, setIsActivateOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const editInitialValues = useMemo(() => {
    if (
      !policy ||
      !requestRulesQuery.data ||
      !editRulesQuery.data ||
      !approvalQuery.data ||
      !eligibilityQuery.data ||
      !accrualQuery.data ||
      !restrictionsQuery.data ||
      !tenureRulesQuery.data
    ) {
      return undefined;
    }
    const sections: Required<Parameters<typeof policyToWizardValues>> = [
      policy,
      requestRulesQuery.data,
      editRulesQuery.data,
      approvalQuery.data,
      eligibilityQuery.data,
      accrualQuery.data,
      restrictionsQuery.data,
      tenureRulesQuery.data,
    ];
    return planned ? plannedChangeToWizardValues(planned.change, ...sections) : policyToWizardValues(...sections);
  }, [
    planned,
    policy,
    requestRulesQuery.data,
    editRulesQuery.data,
    approvalQuery.data,
    eligibilityQuery.data,
    accrualQuery.data,
    restrictionsQuery.data,
    tenureRulesQuery.data,
  ]);

  const plannedInEditor = useMemo(
    () =>
      planned
        ? {
            startsOn: planned.startsOn,
            choices: {
              quotaChange: planned.change.quotaChange ?? NO_CHOICES.quotaChange,
              recountRequestIds: planned.change.recountRequestIds ?? [],
              approveRequestIds: planned.change.approveRequestIds ?? [],
            },
          }
        : undefined,
    [planned],
  );

  // The editor is filled from every section at once: one that did not load keeps it from opening.
  const failedSections = [
    requestRulesQuery,
    editRulesQuery,
    approvalQuery,
    eligibilityQuery,
    accrualQuery,
    restrictionsQuery,
    tenureRulesQuery,
    plannedQuery,
  ].filter((q) => q.isError && !q.data);

  /** Everything the editor holds, as one body: what is saved, and what the change list is asked about. */
  const editedRequest = (values: PolicyWizardValues): SaveTimeOffPolicyRequest => ({
    policy: buildUpdatePolicyRequest(values),
    requestRules: buildRequestRulesRequest(values),
    editRules: buildEditRulesRequest(values),
    eligibility: buildEligibilityRequest(values),
    accrual: buildAccrualRequest(values),
    restrictions: buildRestrictionsRequest(values),
    tenureRules: buildTenureRulesRequest(values),
    // Untouched and never set up: left out, so the backend's "an administrator decides" stands rather than the
    // wizard's "not required" being written over it.
    approval:
      approvalQuery.data?.configured || planned?.change.approval || !editInitialValues || approvalStepChanged(editInitialValues, values)
        ? buildApprovalRequest(values)
        : undefined,
    // The version the wizard was filled from. A colleague's save since then is refused (E00409):
    // the wizard stays open with the message, and nothing of theirs is overwritten.
    version: values.version,
  });

  /** One call, one transaction: a refusal never leaves some sections written and others not. */
  const handleEditSave = async (values: PolicyWizardValues, _activate: boolean, choices: PolicyChangeChoices, startsOn: string | null) => {
    if (!policy) return;
    const change = { ...editedRequest(values), ...choices };
    if (startsOn) await planMutation.mutateAsync({ id: policy.id, startsOn, change });
    else await saveMutation.mutateAsync({ id: policy.id, ...change, replacePlannedChange: planned ? true : undefined });

    setIsEditOpen(false);
  };


  const handleArchive = async () => {
    if (!policy) return;
    try {
      await archiveMutation.mutateAsync({ id: policy.id });
      setIsArchiveOpen(false);
    } catch (error) {
      setArchiveError(messageForError(error));
    }
  };

  const handleDelete = async () => {
    if (!policy) return;
    try {
      await deleteMutation.mutateAsync({ id: policy.id });
      setIsDeleteOpen(false);
      router.push(listHref);
    } catch (error) {
      // Deleting an active policy is refused; the dialog stays open to show the reason.
      setDeleteError(error instanceof Error ? error.message : t("policies.detail.deleteFailed"));
    }
  };

  // Below every hook: an early return above them would change the hook count. A failed read gets a
  // region, not a crash.
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} />;

  if (isLoading || !policy) {
    return (
      <div>
        <SettingsPageHeader title={t("policies.detail.fallbackTitle")} backHref={listHref} />
        <Skeleton className="mt-6 h-40 w-full rounded-control" />
      </div>
    );
  }

  // Not before it is known whether a change is planned: the editor would open on the wrong values.
  const editorReady = Boolean(editInitialValues && plannedQuery.data);
  const status = policyStatus(policy.status);
  const isArchived = policy.status === TimeOffPolicyStatus.Archived;
  const isDraft = policy.status === TimeOffPolicyStatus.Draft;

  return (
    <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
      <div className="shrink-0">
        <SettingsPageHeader title={policy.name} backHref={listHref} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="flex items-center gap-2.5">
            <StatusBadge status={status}/>
            {leaveType && (
              <span className="text-body text-tertiary">{t("policies.detail.inLeaveType", { name: leaveType.name })}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canManage && isDraft && (
              <Button type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5"
                loading={activateMutation.isPending}
                onClick={() =>
                  policy.restored
                    ? setIsActivateOpen(true)
                    : void activateMutation.mutateAsync({ id: policy.id }).catch(showError)}
              >
                <Icon icon={PlayIcon} size="sm" />
                {t("policies.detail.activate")}
              </Button>
            )}
            {canManage && policy.status === TimeOffPolicyStatus.Active && (
              <Button type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5"
                onClick={() => setIsArchiveOpen(true)}
              >
                <Icon icon={Archive02Icon} size="sm" />
                {tCommon("actions.archive")}
              </Button>
            )}
            {canManage && isDraft && (
              <Button type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5 text-danger-text hover:text-status-declined-text"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Icon icon={Delete02Icon} size="sm" />
                {tCommon("actions.delete")}
              </Button>
            )}
            {canManage && !isArchived && !planned && (
              <Button type="button" size="sm" className="gap-1.5" onClick={() => setIsEditOpen(true)}>
                <Icon icon={PencilEdit02Icon} size="sm" />
                {tCommon("actions.edit")}
              </Button>
            )}
          </div>
        </div>

        {planned ? (
          <PlannedChangeBanner
            policyId={policy.id}
            planned={planned}
            canManage={canManage}
            onEdit={() => setIsEditOpen(true)}
          />
        ) : null}
      </div>

      <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col pt-5">
        <TabsList className="flex-none">
          <TabsTrigger value="overview">{t("policies.detail.tabOverview")}</TabsTrigger>
          <TabsTrigger value="assignments" className="gap-1.5">
            <Icon icon={UserGroupIcon} size="sm" />
            {t("policies.detail.tabAssignments")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 min-h-0 flex-1 overflow-y-auto pb-6">
          <PolicyOverview policy={policy} />
        </TabsContent>

        <TabsContent value="assignments" className="mt-5 min-h-0 flex-1 pb-6">
          <PolicyAssignmentsTab
            policyId={policy.id}
            policyName={policy.name}
            isArchived={isArchived}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={isEditOpen && !editorReady} onOpenChange={(open) => { if (!open) setIsEditOpen(false); }}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("policyWizard.editTitle")}</DialogTitle>
          </DialogHeader>
          {failedSections.length > 0 ? (
            <ErrorState
              compact
              error={failedSections[0].error}
              onRetry={() => failedSections.forEach((q) => void q.refetch())}
            />
          ) : (
            <Skeleton className="h-40 w-full" />
          )}
        </DialogContent>
      </Dialog>

      <PolicyWizardModal
        isOpen={isEditOpen && editorReady}
        isLoading={saveMutation.isPending || planMutation.isPending}
        mode="edit"
        canPlan={policy.status === TimeOffPolicyStatus.Active}
        planned={plannedInEditor}
        leaveTypeName={leaveType?.name}
        initialValues={editInitialValues}
        policyId={policy?.id}
        editedRequest={editedRequest}
        halfDayRequests={editImpactQuery.data?.halfDayRequests}
        // A refusal is thrown to the wizard, which stays open and shows it in the form (under Name when the
        // name is taken).
        onSubmitAction={handleEditSave}
        onCancelAction={() => setIsEditOpen(false)}
      />

      <ConfirmActionModal
        isOpen={isArchiveOpen}
        title={t("policies.archive.title", { name: policy.name })}
        description={t("policies.archive.description")}
        confirmLabel={tCommon("actions.archive")}
        isLoading={archiveMutation.isPending}
        errorMessage={archiveError}
        onConfirmAction={handleArchive}
        onCancelAction={() => {
          setIsArchiveOpen(false);
          setArchiveError(null);
        }}
      />

      <ActivateRestoredPolicyModal
        policy={isActivateOpen ? policy : null}
        isLoading={activateMutation.isPending}
        onActivate={(resume) => activateMutation.mutateAsync({ id: policy.id, resume })}
        onClose={() => setIsActivateOpen(false)}
      />

      <DeleteTimeOffPolicyModal
        isOpen={isDeleteOpen}
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        policy={policy}
        onConfirmAction={handleDelete}
        onRequestCloseAction={() => {
          setIsDeleteOpen(false);
          setDeleteError(null);
        }}
      />
    </div>
  );
}
