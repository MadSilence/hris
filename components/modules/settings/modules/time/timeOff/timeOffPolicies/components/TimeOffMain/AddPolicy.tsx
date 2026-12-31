"use client";

import { useEffect, useMemo, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon, DashboardSquare02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { UpdateTimeOffPolicyApprovalSettingsRequest } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FieldError } from "@/components/desact/field-error";
import { LEAVE_TYPE_ICONS } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/lib/leaveTypeIcons";
import { useLeaveLawCountries } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks";
import { useTimeOffPolicyApprovalSettings } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyApprovalSettings/hooks/useTimeOffPolicyApprovalSettings";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { cn } from "@/lib/cn";
import { freeCopyName } from "@/lib/copyName";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { setPolicyPartsSetUpAction } from "../../actions/setPolicyPartsSetUpAction";
import { useActivateTimeOffPolicy } from "../../hooks/useActivateTimeOffPolicy";
import { useCreateTimeOffPolicy } from "../../hooks/useCreateTimeOffPolicy";
import { useSaveTimeOffPolicy } from "../../hooks/useSaveTimeOffPolicy";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/timeOff/data/useTimeOffPolicies";
import type { StartFrom } from "./StartCards";
import { TemplateWindow, type TemplateTab } from "./TemplateWindow";
import { draftOf, requestOf } from "../PolicyDetailContainer/approval/approvalDraft";
import { partsOf, policyRequestOf } from "../policySetup";
import { usePolicyValues } from "../usePolicyValues";
import {
  buildCreatePolicyRequest,
  NEW_POLICY_APPROVAL,
  PolicyWizardModal,
  type PolicyWizardValues,
  type WizardStepId,
} from "../wizard";

type From = "copy" | "template" | "scratch";
type Start = {
  values?: Partial<PolicyWizardValues>;
  approval: UpdateTimeOffPolicyApprovalSettingsRequest;
  /** Opens on the summary, everything being filled in. */
  ready?: boolean;
};

/**
 * A new policy: its category and what it starts from, then its settings step by step. `from` skips the first window
 * when the start was chosen already. Mounted while open.
 */
export const AddPolicy: FC<{
  category: LeaveType;
  categories: LeaveType[];
  policies: TimeOffPolicy[];
  from?: StartFrom;
  /** Settings written already, by the chat: the window opens on their summary. */
  written?: Partial<PolicyWizardValues>;
  onClose: () => void;
}> = ({ category, categories, policies, from: startFrom, written, onClose }) => {
  const [categoryId, setCategoryId] = useState(category.id);
  const [copying, setCopying] = useState<string | null>(null);
  const fromScratch = (forCategory: string): Start => {
    // Why somebody is ill is nobody's business but theirs, their manager's and HR's.
    const sick = categories.find((one) => one.id === forCategory)?.category === LeaveTypeCategory.Sick;
    return { values: sick ? { hiddenFromEmployees: true } : undefined, approval: NEW_POLICY_APPROVAL };
  };
  const [start, setStart] = useState<Start | null>(
    written ? { values: written, approval: NEW_POLICY_APPROVAL, ready: true } : startFrom === "scratch" ? fromScratch(category.id) : null,
  );
  const [templates, setTemplates] = useState<TemplateTab | null>(
    startFrom === "law" ? "country" : startFrom === "template" ? "noddo" : null,
  );

  if (start) {
    return <NewPolicy categoryId={categoryId} categories={categories} start={start} onCategory={setCategoryId} onClose={onClose} />;
  }
  if (templates) {
    return (
      <TemplateWindow
        startTab={templates}
        onUse={(values) => setStart({ values, approval: NEW_POLICY_APPROVAL, ready: true })}
        onBack={startFrom ? undefined : () => setTemplates(null)}
        onClose={onClose}
      />
    );
  }
  if (copying) {
    return <Copied policyId={copying} policies={policies} onReady={setStart} onClose={onClose} />;
  }
  return (
    <StartWindow
      categoryId={categoryId}
      categories={categories}
      policies={policies}
      onCategory={setCategoryId}
      onNext={(from, policyId) => {
        if (from === "copy" && policyId) setCopying(policyId);
        else if (from === "template") setTemplates("country");
        else setStart(fromScratch(categoryId));
      }}
      onClose={onClose}
    />
  );
};

const StartWindow: FC<{
  categoryId: string;
  categories: LeaveType[];
  policies: TimeOffPolicy[];
  onCategory: (id: string) => void;
  onNext: (from: From, policyId: string | null) => void;
  onClose: () => void;
}> = ({ categoryId, categories, policies, onCategory, onNext, onClose }) => {
  const t = useTranslations("timeOff.newPolicy");
  const tCommon = useTranslations("common");
  const { data: countries } = useLeaveLawCountries(true);
  const [from, setFrom] = useState<From>("template");
  const [source, setSource] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const options: { value: From; icon: typeof Copy01Icon }[] = [
    { value: "template", icon: DashboardSquare02Icon },
    ...(policies.length > 0 ? [{ value: "copy" as const, icon: Copy01Icon }] : []),
    { value: "scratch", icon: PlusSignIcon },
  ];
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        aria-describedby={undefined}
        className="sm:max-w-[720px]"
        onOpenAutoFocus={(event) => {
          // A focused select opens its list, which would cover the choice below.
          event.preventDefault();
          (event.currentTarget as HTMLElement).querySelector<HTMLElement>('[role="radio"][data-state="checked"]')?.focus();
        }}
      >
        <DialogTitle>{t("title")}</DialogTitle>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (from !== "copy" || source) onNext(from, source);
          }}
        >
          <div className="sm:w-80">
            <SettingsField label={t("category")} htmlFor="new-policy-category">
              <SearchableSelect
                id="new-policy-category"
                options={categories.map((one) => ({ value: one.id, label: one.name, icon: <Icon icon={LEAVE_TYPE_ICONS[one.icon]} size="sm" /> }))}
                value={categoryId}
                onChange={(id) => { if (id) onCategory(id); }}
                clearable={false}
              />
            </SettingsField>
          </div>
          <div className="flex flex-col gap-2">
            <span id="new-policy-from" className="text-label text-primary">{t("from")}</span>
            <RadioGroup aria-labelledby="new-policy-from" value={from} onValueChange={(next) => setFrom(next as From)} className="grid gap-3 sm:grid-cols-2">
              {options.map(({ value, icon }) => (
                <label
                  key={value}
                  className={cn(
                    "relative flex cursor-pointer flex-col rounded-panel border p-4.5 has-[:focus-visible]:shadow-focus",
                    from === value ? "border-accent bg-accent-subtle" : "border-field bg-card",
                  )}
                >
                  <RadioGroupItem value={value} className="sr-only" />
                  <span aria-hidden className={cn("grid size-12 place-items-center rounded-card text-accent-text", from === value ? "bg-card" : "bg-mist")}>
                    <Icon icon={icon} size="lg" />
                  </span>
                  <span className="mt-3 text-card-title text-primary">{t(`${value}.title`)}</span>
                  <span className="text-label font-normal text-tertiary">{t(value === "template" && !countries?.length ? "template.noCountries" : `${value}.text`)}</span>
                </label>
              ))}
            </RadioGroup>
          </div>
          {from === "copy" ? (
            <div className="sm:w-80">
              <SettingsField label={t("source")} htmlFor="new-policy-source">
                <SearchableSelect
                  id="new-policy-source"
                  options={policies.map((one) => ({ value: one.id, label: one.name, icon: <PolicyMarker color={one.color} size="sm" /> }))}
                  value={source}
                  onChange={(id) => setSource(id ?? null)}
                  clearable={false}
                />
              </SettingsField>
              <FieldError>{tried && !source ? t("sourceMissing") : null}</FieldError>
            </div>
          ) : null}
          <DialogFooter>
            <DialogCancel onClick={onClose} type="button" variant="secondary">{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit">{tCommon("actions.next")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

/** Reads the policy being copied, with who approves it. */
const Copied: FC<{ policyId: string; policies: TimeOffPolicy[]; onReady: (start: Start) => void; onClose: () => void }> = ({
  policyId,
  policies,
  onReady,
  onClose,
}) => {
  const t = useTranslations("timeOff.newPolicy");
  const tCopy = useTranslations("timeOff.policyPage.duplicate");
  const { values, error, retry } = usePolicyValues(policyId);
  const approval = useTimeOffPolicyApprovalSettings({ policyId });
  const failure = error ?? (approval.data ? null : approval.error);

  const start = useMemo((): Start | null => {
    if (!values || !approval.data) return null;
    const { version: _version, color: _color, ...rest } = values;
    const { rules, ...how } = requestOf(draftOf(approval.data));
    return {
      values: {
        ...rest,
        name: freeCopyName(tCopy("copyName", { name: values.name }), policies.map((one) => one.name)),
        // It belongs to the policy that was already turned on, not to a copy nobody has yet.
        grantingModeLocked: false,
        forHolidays: false,
      },
      approval: approval.data.configured ? { ...how, rules: rules?.map((rule) => ({ ...rule, id: null })) } : NEW_POLICY_APPROVAL,
    };
  }, [values, approval.data, policies, tCopy]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-[720px]">
        <DialogTitle>{t("title")}</DialogTitle>
        {failure ? (
          <ErrorState compact error={failure} onRetry={() => { retry(); void approval.refetch(); }} />
        ) : start ? (
          <Ready start={start} onReady={onReady} />
        ) : (
          <div className="flex h-40 items-center justify-center"><NodRing size="md" /></div>
        )}
      </DialogContent>
    </Dialog>
  );
};

/** Hands over what was read once it is all here. */
const Ready: FC<{ start: Start; onReady: (start: Start) => void }> = ({ start, onReady }) => {
  useEffect(() => { onReady(start); }, [start, onReady]);
  return null;
};

const NewPolicy: FC<{
  categoryId: string;
  categories: LeaveType[];
  start: Start;
  onCategory: (id: string) => void;
  onClose: () => void;
}> = ({ categoryId, categories, start, onCategory, onClose }) => {
  const create = useCreateTimeOffPolicy();
  const save = useSaveTimeOffPolicy();
  const activate = useActivateTimeOffPolicy();
  const invalidate = useInvalidateTimeOffPoliciesQuery();
  /** The draft an earlier try left, and its category: trying again goes on with it. */
  const created = useRef<{ id: string; categoryId: string } | null>(null);

  const submit = async (values: PolicyWizardValues, how: { activate: boolean; done: WizardStepId[] }) => {
    if (created.current?.categoryId !== categoryId) {
      const id = (await create.mutateAsync(buildCreatePolicyRequest(values, categoryId))).data?.id;
      if (!id) return;
      created.current = { id, categoryId };
    }
    const { id } = created.current;
    await save.mutateAsync({ id, ...policyRequestOf(values), approval: start.approval });
    if (how.activate) await activate.mutateAsync({ id });
    else unwrapAction(await setPolicyPartsSetUpAction({ id, parts: partsOf(how.done) }));
    invalidate();
    onClose();
  };

  return (
    <PolicyWizardModal
      isLoading={create.isPending || save.isPending || activate.isPending}
      startValues={start.values}
      startStep={start.ready ? "check" : undefined}
      categories={categories.map((one) => ({ value: one.id, label: one.name }))}
      categoryId={categoryId}
      categoryName={categories.find((one) => one.id === categoryId)?.name}
      onCategory={onCategory}
      onSaveAction={submit}
      onCancelAction={onClose}
    />
  );
};
