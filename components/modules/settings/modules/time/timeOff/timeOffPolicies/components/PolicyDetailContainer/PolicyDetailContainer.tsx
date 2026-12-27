"use client";

import { useMemo, useState, type FC, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, ToggleOffIcon } from "@hugeicons/core-free-icons";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { useCanAccess } from "@/components/auth/useAccess";
import { ForbiddenError } from "@/components/clients/exceptions";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useRestoreAsking } from "@/components/modules/archive";
import { useTimeOffPolicyAssignments } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments";
import { SettingsLoadError, SettingsPage, SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { LawFlag } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/components";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge, type EntityStatus } from "@/components/ui/StatusBadge";
import { useDateFormatter, useDisplayLanguage, momentDay } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { toPolicyColor } from "@/lib/theme/tags";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { TimeOffPolicy } from "@/models/timeOff";
import { setPolicyPartsSetUpAction } from "../../actions/setPolicyPartsSetUpAction";
import { useActivateTimeOffPolicy } from "../../hooks/useActivateTimeOffPolicy";
import { useDeleteTimeOffPolicy } from "../../hooks/useDeleteTimeOffPolicy";
import { useDuplicateTimeOffPolicy } from "../../hooks/useDuplicateTimeOffPolicy";
import { useHoldPolicyArchive } from "../../hooks/useHoldPolicyArchive";
import { useSaveTimeOffPolicy } from "../../hooks/useSaveTimeOffPolicy";
import { useInvalidateTimeOffPoliciesQuery, useTimeOffPolicies } from "../../hooks/useTimeOffPolicies";
import { usePlanTimeOffPolicyChange, useTimeOffPolicyPlannedChange } from "../../hooks/useTimeOffPolicyPlannedChange";
import { useTurnOffTimeOffPolicy } from "../../hooks/useTurnOffTimeOffPolicy";
import { useUnarchiveTimeOffPolicy } from "../../hooks/useUnarchiveTimeOffPolicy";
import { ActivateRestoredPolicyModal } from "../modals/ActivateRestoredPolicyModal";
import { ArchiveTimeOffPolicyModal } from "../modals/ArchiveTimeOffPolicyModal";
import { DeleteTimeOffPolicyModal } from "../modals/DeleteTimeOffPolicyModal";
import { DuplicateTimeOffPolicyModal } from "../modals/DuplicateTimeOffPolicyModal";
import { TurnOffPolicyModal } from "../modals/TurnOffPolicyModal";
import { TurnOnPolicyModal } from "../modals/TurnOnPolicyModal";
import { partsOf, policyRequestOf, STEP_COUNT, stepsNotSetUp } from "../policySetup";
import { usePolicyValues } from "../usePolicyValues";
import {
  changedSteps,
  NO_CHOICES,
  plannedChangeToWizardValues,
  PolicyWizardModal,
  type PolicyChangeChoices,
  type PolicyWizardValues,
  type WizardStepId,
} from "../wizard";
import { ApprovalTab } from "./approval/ApprovalTab";
import { usePeopleById } from "./approval/useApprovalWords";
import { NotLiveYet } from "./NotLiveYet";
import { PlannedChangeBanner } from "./PlannedChangeBanner";
import { OffPill } from "../OffPill";
import { PolicyPeopleTab } from "./PolicyPeopleTab";
import { PolicyRules, PolicyRulesSkeleton } from "./PolicyRules";
import { displayName } from "@/models/user/personName";

export const POLICY_TABS = ["rules", "approval", "people"] as const;
export type PolicyTab = (typeof POLICY_TABS)[number];

const STATUS: Record<Exclude<TimeOffPolicyStatus, TimeOffPolicyStatus.Off>, EntityStatus> = {
  [TimeOffPolicyStatus.Active]: "active",
  [TimeOffPolicyStatus.Archived]: "archived",
  [TimeOffPolicyStatus.Draft]: "draft",
};

/** One policy: its rules in sentences, who approves, who has it. `tab` comes from the address. */
export default function PolicyDetailContainer({ leaveTypeId, policyId, tab }: { leaveTypeId: string; policyId: string; tab?: string }) {
  const t = useTranslations("timeOff.policyPage");
  const { policy, sections, values, error, retry } = usePolicyValues(policyId);
  const planned = useTimeOffPolicyPlannedChange(policyId);
  const assignments = useTimeOffPolicyAssignments({ policyId });
  const current = POLICY_TABS.find((one) => one === tab) ?? "rules";
  const listHref = `/settings/time/leave-type?category=${leaveTypeId}`;
  const steps = [{ label: t("timeOff"), href: listHref }];

  const failure = error ?? (planned.isError && !planned.data ? planned.error : null);
  if (failure instanceof ForbiddenError) return <AccessDenied />;
  if (failure) return <SettingsLoadError error={failure} onRetry={() => { retry(); void planned.refetch(); }} />;

  const people = assignments.data?.filter((one) => one.status === TimeOffPolicyAssignmentStatus.Active).length;
  const tabs = (
    <SettingsTabs
      label={t("tabs.label")}
      current={current}
      tabs={POLICY_TABS.map((id) => ({
        id,
        label: t(`tabs.${id}`),
        href: `/settings/time/leave-type/${leaveTypeId}/policies/${policyId}?tab=${id}`,
        count: id === "people" && people ? people : undefined,
      }))}
    />
  );
  if (!policy) return <SettingsPage title={t("loadingTitle")} steps={steps} tabs={tabs}><PolicyRulesSkeleton /></SettingsPage>;

  return (
    <Page
      policy={policy}
      values={values}
      sections={sections}
      planned={planned.data ? planned.data.planned ?? null : undefined}
      peopleCount={people ?? 0}
      tab={current}
      tabs={tabs}
      steps={steps}
      listHref={listHref}
      leaveTypeId={leaveTypeId}
    />
  );
}

type PageProps = {
  policy: TimeOffPolicy;
  values: PolicyWizardValues | null;
  sections: ReturnType<typeof usePolicyValues>["sections"];
  /** Undefined until it is known whether a change is planned. */
  planned: NonNullable<ReturnType<typeof useTimeOffPolicyPlannedChange>["data"]>["planned"] | undefined;
  peopleCount: number;
  tab: PolicyTab;
  tabs: ReactNode;
  steps: { label: string; href: string }[];
  listHref: string;
  leaveTypeId: string;
};

const Page: FC<PageProps> = ({ policy, values, sections, planned: waiting, peopleCount, tab, tabs, steps, listHref, leaveTypeId }) => {
  const t = useTranslations("timeOff.policyPage");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const lawOf = policy.lawCountry ? countryName(policy.lawCountry, language) : null;
  const router = useRouter();
  // UX only, the right every write on this page asks for.
  const canManage = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "MANAGE");
  const { data: policies } = useTimeOffPolicies();
  const invalidate = useInvalidateTimeOffPoliciesQuery();
  const save = useSaveTimeOffPolicy();
  const plan = usePlanTimeOffPolicyChange();
  const activate = useActivateTimeOffPolicy();
  const turnOff = useTurnOffTimeOffPolicy();
  const archive = useHoldPolicyArchive();
  const remove = useDeleteTimeOffPolicy();
  const duplicate = useDuplicateTimeOffPolicy();
  const unarchive = useUnarchiveTimeOffPolicy();
  const restore = useRestoreAsking({ resource: "time-off/policies", restore: (id) => unarchive.mutateAsync({ id }) });
  const [editing, setEditing] = useState<WizardStepId | null>(null);
  const [asking, setAsking] = useState<"turnOn" | "turnOff" | "archive" | "delete" | "duplicate" | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

  const isDraft = policy.status === TimeOffPolicyStatus.Draft;
  const isArchived = policy.status === TimeOffPolicyStatus.Archived;
  const isOff = policy.status === TimeOffPolicyStatus.Off;
  const notSetUp = isDraft && !lawOf ? stepsNotSetUp(policy.partsSetUp) : [];
  // The law filled in every part: such a draft is only checked and turned on.
  const settingUp = notSetUp.length > 0;

  const editorValues = useMemo(
    () => (waiting && sections ? plannedChangeToWizardValues(waiting.change, ...sections) : values),
    [waiting, sections, values],
  );
  const startsOn = waiting?.startsOn;
  const planned = useMemo(() => (waiting && startsOn ? { ...waiting, startsOn } : null), [waiting, startsOn]);
  const keptBack = Boolean(waiting) && !startsOn;
  const notLive = canManage && keptBack && values && editorValues
    ? { values: editorValues, changed: changedSteps(values, editorValues) }
    : undefined;
  const plannedInEditor = useMemo(
    () => planned
      ? {
          startsOn: planned.startsOn,
          choices: {
            quotaChange: planned.change.quotaChange ?? NO_CHOICES.quotaChange,
            renewalChange: planned.change.renewalChange ?? NO_CHOICES.renewalChange,
            approveRequestIds: planned.change.approveRequestIds ?? [],
          },
        }
      : undefined,
    [planned],
  );

  const ask = (what: typeof asking) => { setRefusal(null); setAsking(what); };
  /** Runs what a dialog asked about; a refusal stays in the dialog. */
  const run = async (action: () => Promise<unknown>) => {
    setRefusal(null);
    try {
      await action();
      setAsking(null);
    } catch (failure) {
      setRefusal(messageForError(failure));
    }
  };

  const saveEdit = async (
    edited: PolicyWizardValues,
    how: { activate: boolean; done: WizardStepId[]; choices: PolicyChangeChoices; startsOn: string | null },
  ) => {
    // What waits in the Approval tab is not the window's: a planned change keeps the approval it was planned with.
    const change = { ...policyRequestOf(edited), approval: planned?.change.approval, ...how.choices };
    if (how.startsOn) await plan.mutateAsync({ id: policy.id, startsOn: how.startsOn, change });
    else await save.mutateAsync({ id: policy.id, ...change, replacePlannedChange: waiting ? true : undefined });
    if (settingUp) {
      const done = partsOf(how.done);
      unwrapAction(await setPolicyPartsSetUpAction({ id: policy.id, parts: [...new Set([...(policy.partsSetUp ?? []), ...done])] as typeof done }));
      if (how.activate) await activate.mutateAsync({ id: policy.id });
      invalidate();
    }
    setEditing(null);
  };

  const keepBack = async (edited: PolicyWizardValues) => {
    await plan.mutateAsync({ id: policy.id, startsOn: null, change: policyRequestOf(edited) });
    setEditing(null);
  };

  const icons = (what: { key: string; icon: IconSvgElement; label: string; onClick: () => void }[]) =>
    what.map((one) => (
      <Tooltip key={one.key}>
        <TooltipTrigger asChild>
          <Button type="button" variant="secondary" size="icon" aria-label={one.label} onClick={one.onClick}>
            <Icon icon={one.icon} size="sm" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{one.label}</TooltipContent>
      </Tooltip>
    ));
  const copyToChange = (
    <Button type="button" variant="secondary" onClick={() => ask("duplicate")}>
      <Icon icon={Copy01Icon} size="sm" />
      {t("law.copy")}
    </Button>
  );
  const duplicateIcon = { key: "duplicate", icon: Copy01Icon, label: tCommon("actions.duplicate"), onClick: () => ask("duplicate") };
  const actions = !canManage ? undefined : isArchived ? (
    <Button type="button" variant="secondary" loading={unarchive.isPending} onClick={() => void restore.start(policy)}>
      <Icon icon={ArchiveArrowUpIcon} size="sm" />
      {t("unarchive")}
    </Button>
  ) : policy.forHolidays ? icons([duplicateIcon]) : isDraft ? (
    <>
      {lawOf ? copyToChange : null}
      {icons([...(lawOf ? [] : [duplicateIcon]), { key: "delete", icon: Delete02Icon, label: t("delete.confirm"), onClick: () => ask("delete") }])}
      {settingUp ? (
        <Button type="button" disabled={!editorValues} onClick={() => setEditing(notSetUp[0])}>{t("continueSetup")}</Button>
      ) : (
        <Button type="button" onClick={() => ask("turnOn")}>{t("turnOn.confirm")}</Button>
      )}
    </>
  ) : (
    <>
      {lawOf ? copyToChange : null}
      {icons([...(lawOf ? [] : [duplicateIcon]), { key: "archive", icon: Archive02Icon, label: tCommon("actions.archive"), onClick: () => ask("archive") }])}
      {isOff ? (
        <Button type="button" onClick={() => ask("turnOn")}>{t("turnOn.confirm")}</Button>
      ) : (
        <Button type="button" variant="secondary" onClick={() => ask("turnOff")}>
          <Icon icon={ToggleOffIcon} size="sm" />
          {t("turnOff.confirm")}
        </Button>
      )}
    </>
  );

  // A planned change is edited from its own line: until its day the policy takes no other.
  const canEdit = canManage && !lawOf && !isArchived && !planned && waiting !== undefined && Boolean(editorValues);

  return (
    <SettingsPage
      title={policy.name}
      steps={steps}
      mark={policy.lawCountry ? <LawFlag countryCode={policy.lawCountry} size="md" /> : <PolicyMarker color={isOff ? null : policy.color} className="size-5.5" />}
      after={
        <>
          {policy.status === TimeOffPolicyStatus.Off ? <OffPill /> : <StatusBadge status={STATUS[policy.status]} label={policy.status === TimeOffPolicyStatus.Active ? t("on") : undefined} />}
          {lawOf ? <Badge>{t("law.chip", { country: lawOf })}</Badge> : null}
        </>
      }
      action={actions}
      tabs={tabs}
    >
      <div className="mx-auto w-full max-w-[1000px] empty:hidden">
        {isArchived && policy.archivedAt ? <ArchivedLine policy={policy} /> : null}
        {lawOf && !isArchived ? <Note>{t("law.note", { country: lawOf })}</Note> : null}
        {settingUp ? (
          <Note>{t.rich("draftNote", {
            done: STEP_COUNT - notSetUp.length,
            total: STEP_COUNT,
            step: t("stepName", { step: notSetUp[0] }),
            b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
          })}</Note>
        ) : null}
        {notLive ? <NotLiveYet policyId={policy.id} changed={notLive.changed} onReview={() => setEditing(notLive.changed[0] ?? "name")} /> : null}
        {planned ? (
          <div className="mb-4">
            <PlannedChangeBanner policyId={policy.id} planned={planned} canManage={canManage} onEdit={() => setEditing("name")} />
          </div>
        ) : null}
      </div>

      {tab === "rules" ? (
        values ? (
          <PolicyRules
            policyId={policy.id}
            name={policy.name}
            color={toPolicyColor(policy.color)}
            values={values}
            notLive={notLive}
            notSetUp={notSetUp}
            onChange={canEdit ? setEditing : undefined}
            canSeeHistory={canManage}
            followsLaw={lawOf !== null}
            people={peopleCount}
          />
        ) : <PolicyRulesSkeleton />
      ) : tab === "approval" ? (
        <ApprovalTab
          policyId={policy.id}
          name={policy.name}
          color={toPolicyColor(policy.color)}
          rules={values ? policyRequestOf(values) : null}
          canEdit={canManage && !isArchived}
        />
      ) : (
        <PolicyPeopleTab policy={policy} isArchived={isArchived} />
      )}

      {editing && editorValues ? (
        <PolicyWizardModal
          mode={settingUp ? "create" : "edit"}
          isLoading={save.isPending || plan.isPending || activate.isPending}
          startStep={editing}
          initialValues={editorValues}
          policyId={policy.id}
          editedRequest={policyRequestOf}
          inUse={!isDraft}
          live={keptBack ? values ?? undefined : undefined}
          onKeepBackAction={!isDraft && !planned ? keepBack : undefined}
          planned={plannedInEditor}
          onSaveAction={saveEdit}
          onCancelAction={() => setEditing(null)}
        />
      ) : null}

      {restore.dialog}
      {asking === "duplicate" ? (
        <DuplicateTimeOffPolicyModal
          isLoading={duplicate.isPending}
          name={policy.name}
          color={policy.color}
          takenNames={(policies ?? []).filter((one) => one.leaveTypeId === policy.leaveTypeId).map((one) => one.name)}
          errorMessage={refusal}
          onCancelAction={() => setAsking(null)}
          onConfirmAction={(name) => void run(async () => {
            const copy = await duplicate.mutateAsync({ id: policy.id, name });
            showSuccess(t("copyMade"));
            if (copy.data?.id) router.push(`/settings/time/leave-type/${leaveTypeId}/policies/${copy.data.id}`);
          })}
        />
      ) : null}
      <ArchiveTimeOffPolicyModal
        policy={asking === "archive" ? policy : null}
        isLoading={archive.isPending}
        errorMessage={archive.errorMessage}
        onConfirmAction={async () => { if (await archive.archive(policy)) setAsking(null); }}
        onCancelAction={() => { setAsking(null); archive.reset(); }}
      />
      <ActivateRestoredPolicyModal
        policy={asking === "turnOn" && policy.restored ? policy : null}
        isLoading={activate.isPending}
        onActivate={(resume) => activate.mutateAsync({ id: policy.id, resume })}
        onClose={() => setAsking(null)}
      />
      {asking === "turnOn" && !policy.restored ? (
        <TurnOnPolicyModal
          policy={policy}
          people={peopleCount}
          isLoading={activate.isPending}
          errorMessage={refusal}
          onConfirmAction={() => void run(() => activate.mutateAsync({ id: policy.id }))}
          onCancelAction={() => setAsking(null)}
        />
      ) : null}
      {asking === "turnOff" ? (
        <TurnOffPolicyModal
          policy={policy}
          people={peopleCount}
          isLoading={turnOff.isPending}
          errorMessage={refusal}
          onConfirmAction={() => void run(() => turnOff.mutateAsync(policy.id))}
          onCancelAction={() => setAsking(null)}
        />
      ) : null}
      {asking === "delete" ? (
        <DeleteTimeOffPolicyModal
          policy={policy}
          isLoading={remove.isPending}
          errorMessage={refusal}
          onConfirmAction={() => void run(async () => {
            await remove.mutateAsync({ id: policy.id });
            router.push(listHref);
          })}
          onCancelAction={() => setAsking(null)}
        />
      ) : null}
    </SettingsPage>
  );
};

const Note: FC<{ icon?: IconSvgElement; children: ReactNode }> = ({ icon, children }) => (
  <p className="mb-6 flex min-h-12 items-center gap-3 rounded-card bg-mist px-4.5 py-3 text-body text-secondary">
    {icon ? <Icon icon={icon} size="sm" className="shrink-0" /> : null}
    <span>{children}</span>
  </p>
);

const ArchivedLine: FC<{ policy: TimeOffPolicy }> = ({ policy }) => {
  const t = useTranslations("timeOff.policyPage");
  const formatDate = useDateFormatter();
  const people = usePeopleById(policy.archivedBy ? [policy.archivedBy] : []);
  const person = policy.archivedBy ? people[policy.archivedBy] : undefined;
  return (
    <Note icon={Archive02Icon}>
      {t("archivedNote", {
        date: policy.archivedAt ? formatDate(momentDay(policy.archivedAt), { style: "medium" }) : "",
        hasPerson: person ? "yes" : "no",
        person: person ? displayName(person) : "",
      })}
    </Note>
  );
};
