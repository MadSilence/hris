"use client";

import { useMemo, useRef, useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import type { SaveTimeOffPolicyRequest, TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogClose, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { FormError } from "@/components/feedback/FormError";
import { useCompanySettings } from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { PolicyActionError } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/policyActionError";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal/ConfirmCancelModal";
import { useDisplayLocale } from "@/lib/date";
import { nextPolicyColor, toPolicyColor, type TagColor } from "@/lib/theme/tags";
import { CheckStep } from "./CheckStep";
import { StepBar } from "./parts";
import { NO_CHOICES, type PolicyChangeChoices } from "./PolicyChangeList";
import { BalanceStep, ChangesStep, DaysStep, NameStep, RequestsStep, TimeAtWorkStep } from "./PolicySteps";
import { ProbationPeople } from "./ProbationPeople";
import { SavePolicyDialog } from "./SavePolicyDialog";
import {
  changedSteps,
  defaultPolicyWizardValues,
  editStepsOf,
  inUnit,
  POLICY_STEPS,
  validatePolicyStep,
  withoutRule,
  withRule,
  type PolicyRuleId,
  type PolicyWizardValues,
  type WizardStepId,
} from "./policyWizardTypes";

/** A working day until the company has set its own. */
const DEFAULT_DAY_MINUTES = 480;

type Props = {
  /** `create` walks the steps to Check and turns the policy on or keeps a draft; `edit` opens any step and saves. */
  mode?: "create" | "edit";
  isLoading?: boolean;
  /** A policy, or a draft whose setup goes on; without it, a new one. */
  initialValues?: PolicyWizardValues;
  /** A new policy: what it starts with in place of the defaults. */
  startValues?: Partial<PolicyWizardValues>;
  startStep?: WizardStepId;
  /** The policy being edited: its own colour is not "in use". */
  policyId?: string;
  categories?: { value: string; label: string }[];
  categoryId?: string;
  categoryName?: string;
  onCategory?: (id: string) => void;
  /** The body a save of these values would send: what the change list is asked about. */
  editedRequest?: (values: PolicyWizardValues) => SaveTimeOffPolicyRequest;
  /** The policy is in use: saving asks first, and may be put off to a later day. */
  inUse?: boolean;
  /** The rules people have now, while the window opens on changes to them that are not live yet. */
  live?: PolicyWizardValues;
  /** Keeps the changes back until somebody saves them. */
  onKeepBackAction?: (values: PolicyWizardValues) => Promise<void>;
  /** The planned change being edited: its day, and what was chosen for the requests it touches. */
  planned?: { startsOn: string; choices: PolicyChangeChoices };
  onSaveAction: (
    values: PolicyWizardValues,
    how: {
      activate: boolean;
      /** The steps gone through, for a draft to be taken up from. */
      done: WizardStepId[];
      choices: PolicyChangeChoices;
      /** Null for a save that takes effect at once. */
      startsOn: string | null;
    },
  ) => Promise<void>;
  onCancelAction: () => void;
};

/** A policy's settings, one question to a step. Mounted while open. */
export const PolicyWizardModal: FC<Props> = ({
  mode = "create",
  isLoading = false,
  initialValues,
  startValues,
  startStep,
  policyId,
  categories,
  categoryId,
  categoryName,
  onCategory,
  editedRequest,
  inUse = false,
  live,
  onKeepBackAction,
  planned,
  onSaveAction,
  onCancelAction,
}) => {
  const tAll = useTranslations("timeOff");
  const t = useTranslations("timeOff.policyWizard");
  const tCommon = useTranslations("common");
  const locale = useDisplayLocale();
  const { data: policies } = useTimeOffPolicies();
  const companySettings = useCompanySettings();
  const editing = mode === "edit";

  const others = useMemo(() => (policies ?? []).filter((one) => one.id !== policyId), [policies, policyId]);
  const stored = policies?.find((one) => one.id === policyId);
  const [opened] = useState<PolicyWizardValues>(
    () => initialValues ?? { ...defaultPolicyWizardValues, color: nextPolicyColor(others.map((one) => one.color)), ...startValues },
  );
  const steps: readonly WizardStepId[] = editing ? editStepsOf(opened) : POLICY_STEPS;
  const [values, setValues] = useState(opened);
  const [step, setStep] = useState<WizardStepId>(startStep ?? "name");
  const [reached, setReached] = useState(() => steps.indexOf(startStep ?? "name"));
  const [usual, setUsual] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState<"leave" | "save" | null>(null);
  const body = useRef<HTMLDivElement>(null);

  const usedBy = useMemo(() => {
    const out: Partial<Record<TagColor, string[]>> = {};
    for (const one of others) (out[toPolicyColor(one.color)] ??= []).push(one.name);
    return out;
  }, [others]);

  const index = steps.indexOf(step);
  const changed = changedSteps(live ?? opened, values);
  const touched = changedSteps(opened, values);
  const busy = saving || isLoading;

  const hoursPerDay = (companySettings.data?.dailyNormMinutes ?? DEFAULT_DAY_MINUTES) / 60;
  const patch = (change: Partial<PolicyWizardValues>) => {
    setValues((now) => ({ ...now, ...change }));
    setError(null);
    if ("name" in change) setNameError(null);
  };
  const addRule = (rule: PolicyRuleId) => { setValues((now) => withRule(now, rule, hoursPerDay)); setError(null); };
  const removeRule = (rule: PolicyRuleId) => { setValues((now) => withoutRule(now, rule)); setError(null); };
  const setUnit = (unit: TimeOffPolicyUnit) => {
    setValues((now) => inUnit(now, unit, hoursPerDay));
    setError(null);
  };

  const open = (next: WizardStepId, message: string | null = null) => {
    setStep(next);
    setError(message);
    setReached((now) => Math.max(now, steps.indexOf(next)));
    body.current?.scrollTo?.({ top: 0 });
  };

  /** Opens the first of the steps that is not ready, with its reason; true when there is none. */
  const ready = (list: readonly WizardStepId[]) => {
    for (const one of list) {
      const problem = validatePolicyStep(one, values, tAll);
      if (problem) {
        open(one, problem);
        return false;
      }
    }
    return true;
  };

  // A step ahead can be pressed: the ones before it are checked as Next would check them.
  const goTo = (next: WizardStepId) => {
    const to = steps.indexOf(next);
    if (!editing && to > index && !ready(steps.slice(index, to))) return;
    open(next);
  };

  const send = async (action: () => Promise<void>) => {
    setError(null);
    setSaving(true);
    try {
      await action();
    } catch (failure) {
      const forName = failure instanceof PolicyActionError ? failure.fieldErrors?.name : undefined;
      if (forName) {
        setAsking(null);
        open("name");
        setNameError(forName);
      } else {
        setError(failure instanceof Error && failure.message ? failure.message : t("saveFailed"));
      }
    } finally {
      setSaving(false);
    }
  };

  const run = (activate: boolean, choices: PolicyChangeChoices, startsOn: string | null) => send(() => onSaveAction(values, {
    activate,
    done: usual ? [...steps] : steps.slice(0, Math.max(reached, index) + (step === "check" ? 1 : 0)).concat(step === "check" ? [] : [step]),
    choices,
    startsOn,
  }));

  const saveDraft = () => { if (ready(steps.slice(0, index + 1))) void run(false, NO_CHOICES, null); };
  const turnOn = () => { if (ready(steps)) void run(true, NO_CHOICES, null); };
  const saveEdit = () => {
    if (!ready(steps)) return;
    if (inUse) setAsking("save");
    else void run(false, NO_CHOICES, null);
  };

  const close = () => {
    if (busy) return;
    if (touched.length > 0) setAsking("leave");
    else onCancelAction();
  };

  const stepProps = { values, patch };
  const ruleProps = { ...stepProps, onAddRule: addRule, onRemoveRule: removeRule };
  const content: Record<WizardStepId, () => ReactNode> = {
    name: () => (
      <NameStep {...stepProps} nameError={nameError} usedBy={usedBy} categories={categories} categoryId={categoryId} onCategory={onCategory} />
    ),
    days: () => <DaysStep {...ruleProps} onUnit={setUnit} />,
    balance: () => <BalanceStep {...ruleProps} />,
    requests: () => <RequestsStep {...ruleProps} />,
    changes: () => <ChangesStep {...stepProps} />,
    timeAtWork: () => <TimeAtWorkStep {...ruleProps} probation={policyId ? <ProbationPeople policyId={policyId} /> : undefined} />,
    check: () => <CheckStep values={values} categoryName={categoryName} usual={usual} onOpen={(next) => open(next)} />,
  };
  const under: Partial<Record<WizardStepId, string>> = {
    ...(editing ? {} : { name: t("name.under") }),
    ...(values.unlimitedQuota || values.forHolidays ? {} : { balance: t("balance.under", { unit: values.unit }) }),
  };

  const cancel = <DialogCancel onClick={close} variant="secondary" disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>;

  return (
    <>
      <Dialog open onOpenChange={(next) => { if (!next) close(); }}>
        <DialogContent
          frame="simple"
          aria-describedby={undefined}
          hideClose
          className="flex flex-col overflow-hidden p-0 sm:max-w-[980px]"
          onInteractOutside={(event) => event.preventDefault()}
        >
          <div className="relative shrink-0 px-7 pt-6">
            <StepBar
              steps={steps.map((id) => ({ id, label: t(`steps.${id}`) }))}
              current={step}
              done={editing ? [] : steps.slice(0, reached + 1)}
              changed={editing ? changed : []}
              onPick={goTo}
            />
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.close")} className="absolute top-4 right-5 text-tertiary">
                <Icon icon={Cancel01Icon} size="sm" />
              </Button>
            </DialogClose>
            <DialogTitle className="mt-8 text-window-question">{step === "balance" && values.forHolidays ? t("balance.holidayQuestion") : t(`${step}.question`)}</DialogTitle>
            {under[step] ? <p className="mt-1 text-body text-tertiary">{under[step]}</p> : null}
          </div>
          <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-7 pt-4 pb-2">{content[step]()}</div>
          <div className="shrink-0 px-7 pt-4 pb-6">
            {error && asking !== "save" ? <FormError className="mb-3" message={error} /> : null}
            <div className="flex items-center justify-between gap-2">
              {editing || index === 0 ? <span /> : (
                <Button type="button" variant="ghost" disabled={busy} onClick={() => open(steps[index - 1])}>
                  <Icon icon={ArrowLeft01Icon} size="sm" />
                  {tCommon("actions.back")}
                </Button>
              )}
              {editing ? (
                <div className="flex items-center gap-4">
                  {changed.length > 0 ? <span className="text-body text-tertiary">{t("changesCount", { count: changed.length })}</span> : null}
                  <div className="flex gap-2">
                    {onKeepBackAction && touched.length > 0 && changed.length > 0 ? (
                      <Button type="button" variant="secondary" disabled={busy} onClick={() => void send(() => onKeepBackAction(values))}>{t("saveDraft")}</Button>
                    ) : null}
                    {cancel}
                    <Button type="button" loading={busy && asking !== "save"} onClick={saveEdit}>{tCommon("actions.save")}</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {index === 0 ? cancel : null}
                  {step === "days" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-accent-text"
                      disabled={busy}
                      onClick={() => {
                        if (!ready(steps.slice(0, index + 1))) return;
                        setUsual(true);
                        open("check");
                      }}
                    >
                      {t("useUsual")}
                    </Button>
                  ) : null}
                  {index > 0 ? (
                    <Button type="button" variant="secondary" disabled={busy} onClick={saveDraft}>{t("saveDraft")}</Button>
                  ) : null}
                  {step === "check" ? (
                    <Button type="button" loading={busy} onClick={turnOn}>{t("turnOn")}</Button>
                  ) : (
                    <Button type="button" disabled={busy} onClick={() => goTo(steps[index + 1])}>
                      {tCommon("actions.next")}
                      <Icon icon={ArrowRight01Icon} size="sm" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {asking === "save" && policyId && editedRequest ? (
        <SavePolicyDialog
          policyId={policyId}
          name={opened.name}
          edited={editedRequest(values)}
          color={opened.color}
          was={stored ? stored.unlimitedQuota ? null : stored.yearlyQuota ?? 0 : null}
          planned={planned}
          saving={busy}
          error={error}
          onSave={(choices, startsOn) => void run(false, choices, startsOn)}
          onClose={() => { setAsking(null); setError(null); }}
        />
      ) : null}
      <ConfirmCancelModal
        isOpen={asking === "leave"}
        title={editing ? t("discard.title", { count: touched.length }) : undefined}
        description={editing
          ? t("discard.text", {
              steps: new Intl.ListFormat(locale, { type: "conjunction" }).format(touched.map((one) => t(`steps.${one}`))),
            })
          : undefined}
        cancelText={editing ? t("discard.keep") : undefined}
        confirmText={editing ? t("discard.discard") : undefined}
        onCancelAction={() => setAsking(null)}
        onConfirmAction={onCancelAction}
      />
    </>
  );
};
