"use client";

import { useMemo, useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, GitBranchIcon, PlusSignIcon, UserGroupIcon, UserIcon } from "@hugeicons/core-free-icons";
import type { TimeOffPolicyApprovalSettings } from "@/models/timeOff";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import { useTimeOffPolicyApprovalSettings } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings";
import { useUpdateTimeOffPolicyApprovalSettings } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useUpdateTimeOffPolicyApprovalSettings";
import { SettingsField, SettingsSaveRow, SettingsSheet, SettingsSheetSkeleton } from "@/components/modules/settings/shared/SettingsSheet";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import { messageForError } from "@/lib/errors/errorMessages";
import { ApprovalRuleDialog } from "./ApprovalRuleDialog";
import { draftOf, problemOf, requestOf, type ApprovalDraft, type HowDraft, type RuleDraft } from "./approvalDraft";
import { Approver, HowFields } from "./HowFields";
import { useApprovalWords, usePeopleById } from "./useApprovalWords";

const NO_FALLBACK = "none";

/** Who approves requests of this policy: for everyone, and its own way for some people. */
export const ApprovalTab: FC<{ policyId: string; canEdit: boolean }> = ({ policyId, canEdit }) => {
  const { data, error, refetch, dataUpdatedAt } = useTimeOffPolicyApprovalSettings({ policyId });
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!data) return <SettingsSheetSkeleton sections={[2, 2]} />;
  // Read again after a save: the new rules come back with ids of their own.
  return <Sheet key={dataUpdatedAt} policyId={policyId} settings={data} canEdit={canEdit} />;
};

const Sheet: FC<{ policyId: string; settings: TimeOffPolicyApprovalSettings; canEdit: boolean }> = ({ policyId, settings, canEdit }) => {
  const t = useTranslations("timeOff.approval");
  const update = useUpdateTimeOffPolicyApprovalSettings();
  const saved = useMemo(() => draftOf(settings), [settings]);
  const [draft, setDraft] = useState<ApprovalDraft>(saved);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<RuleDraft | "new" | null>(null);
  const dirty = JSON.stringify(requestOf(draft)) !== JSON.stringify(requestOf(saved));
  const ids = [draft.how, ...draft.rules.map((rule) => rule.how)]
    .flatMap((how) => how.approvers.flatMap((one) => (one.userId ? [one.userId] : [])));
  const people = usePeopleById(ids);
  const { summary } = useApprovalWords(people);

  const patch = (change: Partial<ApprovalDraft>) => {
    setDraft((now) => ({ ...now, ...change }));
    setError(null);
  };
  const save = async () => {
    const problem = problemOf(draft.how);
    if (problem) {
      setError(t(`problems.${problem}`));
      return;
    }
    try {
      await update.mutateAsync({ policyId, ...requestOf(draft) });
    } catch (failure) {
      setError(messageForError(failure));
    }
  };
  const keepRule = (rule: RuleDraft) => {
    patch({
      rules: draft.rules.some((one) => one.key === rule.key)
        ? draft.rules.map((one) => (one.key === rule.key ? rule : one))
        : [...draft.rules, rule],
    });
    setEditing(null);
  };

  return (
    <SettingsSheet className="max-w-[1000px]">
      <Part icon={UserGroupIcon} title={t("everyone")}>
        {canEdit ? (
          <>
            <HowFields value={draft.how} onChange={(how) => patch({ how })} people={people} />
            {needsFallback(draft) ? (
              <FallbackField
                roleId={draft.fallbackRoleId}
                roleName={settings.fallbackRoleName}
                onChange={(fallbackRoleId) => patch({ fallbackRoleId })}
              />
            ) : null}
          </>
        ) : (
          <HowText how={draft.how} people={people} />
        )}
      </Part>
      <Part icon={GitBranchIcon} title={t("forSome")}>
        {draft.rules.length === 0 ? <p className="py-2 text-body text-tertiary">{t("noRules")}</p> : null}
        <ul>
          {draft.rules.map((rule) => (
            <li key={rule.key} className="relative flex min-h-15 items-center gap-3 border-t border-divider pr-1 first:border-t-0">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-mist text-tertiary">
                <Icon icon={rule.who === "PICK" ? UserIcon : UserGroupIcon} size="sm" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => setEditing(rule)}
                    className="truncate text-left text-body font-medium text-primary outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
                  >
                    {rule.name}
                  </button>
                ) : (
                  <span className="truncate text-body font-medium text-primary">{rule.name}</span>
                )}
                <span className="truncate text-hint text-tertiary">{summary(rule.how)}</span>
              </span>
              {canEdit ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("removeRule", { name: rule.name })}
                  onClick={() => patch({ rules: draft.rules.filter((one) => one.key !== rule.key) })}
                  className="relative z-10 text-tertiary"
                >
                  <Icon icon={Cancel01Icon} size="sm" />
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        {canEdit ? (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="flex h-12 w-full items-center gap-2 border-t border-divider text-body font-medium text-accent-text outline-none focus-visible:shadow-focus"
          >
            <Icon icon={PlusSignIcon} size="sm" />
            {t("addRule")}
          </button>
        ) : null}
        {draft.rules.length > 1 ? <p className="mt-2 text-hint text-tertiary">{t("overlap")}</p> : null}
      </Part>
      {canEdit ? <SettingsSaveRow dirty={dirty} saving={update.isPending} error={error} onSave={() => void save()} /> : null}
      {editing ? (
        <ApprovalRuleDialog rule={editing === "new" ? null : editing} onSave={keepRule} onClose={() => setEditing(null)} />
      ) : null}
    </SettingsSheet>
  );
};

const needsFallback = (draft: ApprovalDraft) => draft.how.required || draft.rules.some((rule) => rule.how.required);

const Part: FC<{ icon: IconSvgElement; title: string; children: ReactNode }> = ({ icon, title, children }) => (
  <section aria-label={title} className="grid gap-x-8 gap-y-4 border-t border-divider px-8 py-7 first:border-t-0 @min-[860px]/page:grid-cols-[200px_minmax(0,1fr)]">
    <h2 className="flex h-10 items-center gap-3 text-card-title text-primary">
      <span aria-hidden className="grid size-9 place-items-center rounded-pill bg-accent-subtle text-accent-text">
        <Icon icon={icon} size="sm" />
      </span>
      {title}
    </h2>
    <div className="min-w-0">{children}</div>
  </section>
);

/** The same setting for somebody who may only read it. */
const HowText: FC<{ how: HowDraft; people: ReturnType<typeof usePeopleById> }> = ({ how, people }) => {
  const t = useTranslations("timeOff.approval");
  const { approverName } = useApprovalWords(people);
  if (!how.required) return <p className="py-2 text-body text-primary">{t("autoHint")}</p>;
  if (how.approvers.length === 0) return <p className="py-2 text-body text-primary">{t("nobodyYet")}</p>;
  return (
    <>
      {how.approvers.length > 1 ? (
        <p className="py-2 text-body text-secondary">
          {how.mode === "SEQUENTIAL" ? t("oneByOne") : how.mode === "ALL" ? t("all") : t("someCount", { count: how.count, of: how.approvers.length })}
        </p>
      ) : null}
      <ol>
        {how.approvers.map((approver) => {
          const person = approver.userId ? people[approver.userId] : undefined;
          return (
            <li key={approver.key} className="flex min-h-14 items-center gap-3 border-t border-divider first:border-t-0">
              <Approver
                person={person}
                name={approverName(approver)}
                about={approver.type === TimeOffPolicyApproverType.SpecificUser ? person?.jobName ?? null : t(`about.${approver.type}`)}
              />
            </li>
          );
        })}
      </ol>
    </>
  );
};

/** The role whose people decide what nobody else can. The list of roles needs its own right; the chosen one always shows. */
const FallbackField: FC<{ roleId: string | null; roleName: string | null; onChange: (roleId: string | null) => void }> = ({
  roleId,
  roleName,
  onChange,
}) => {
  const t = useTranslations("timeOff.approval.fallback");
  const { data: roles } = useRoles();
  const live = (roles ?? []).filter((role) => !role.archived && !role.systemOwner);
  const known = roleId && !live.some((role) => role.id === roleId) ? [{ id: roleId, name: roleName ?? t("chosen") }] : [];
  return (
    <div className="mt-4 border-t border-divider pt-4">
      <SettingsField label={t("label")} htmlFor="approval-fallback" hint={roleId ? t("hint") : t("noneHint")}>
        <SearchableSelect
          id="approval-fallback"
          options={[...[...known, ...live].map((role) => ({ value: role.id, label: role.name })), { value: NO_FALLBACK, label: t("none") }]}
          value={roleId ?? NO_FALLBACK}
          onChange={(next) => next && onChange(next === NO_FALLBACK ? null : next)}
          clearable={false}
        />
      </SettingsField>
    </div>
  );
};
