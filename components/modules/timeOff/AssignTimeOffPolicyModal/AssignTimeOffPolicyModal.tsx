"use client";

import { useMemo, useRef, useState, type FC, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { TimeOffPolicyStatus, type TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { NoResults } from "@/components/feedback/EmptyState";
import { FormError } from "@/components/feedback/FormError";
import { Illustration } from "@/components/illustrations";
import { useLeaveTypes } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import { grantToSend } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/GrantChoiceField";
import { useCreateTimeOffPolicyAssignment } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useCreateTimeOffPolicyAssignment";
import { useAskTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
import { unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SearchBox } from "@/components/ui/SearchBox";
import { cn } from "@/lib/cn";
import { isoToday } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import type { EmployeeTimeOffBalance, TimeOffPolicy } from "@/models/timeOff";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { longLeaveOf } from "@/models/timeOff/longLeave";
import { TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyRenewalType";
import { PolicyQuestions } from "./PolicyQuestions";

/** More than these do not fit the window: they get a search and stand under their categories. */
const MOST_AT_ONCE = 6;

type Props = {
  userId: string;
  /** Null for the reader's own profile. */
  firstName: string | null;
  policies: TimeOffPolicy[];
  /** The person's balances, one per policy they have. */
  balances: EmployeeTimeOffBalance[];
  onCloseAction: () => void;
};

/** What is answered inside a ticked policy; null is not yet. */
type Answers = { grant: TimeOffGrantChoice | null; switchPolicy: boolean | null };
const UNANSWERED: Answers = { grant: null, switchPolicy: null };

/** Policies given to one person in one go, from their profile. Mounted while open. */
export const AssignTimeOffPolicyModal: FC<Props> = ({ userId, firstName, policies, balances, onCloseAction }) => {
  const t = useTranslations("calendar.assign");
  const tCommon = useTranslations("common");
  const create = useCreateTimeOffPolicyAssignment();
  const invalidateBalances = useInvalidateEmployeeTimeOffBalancesQuery();
  const { data: types } = useLeaveTypes();
  // UX only: the button leads to a page this right opens.
  const maySeeSettings = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "VIEW");

  const [today] = useState(() => isoToday());
  /** The ticked policies, in the order they were ticked. */
  const [picks, setPicks] = useState<Record<string, Answers>>({});
  const [effectiveFrom, setEffectiveFrom] = useState(today);
  const [busy, setBusy] = useState(false);
  const [words, setWords] = useState("");
  const [tried, setTried] = useState(false);
  /** What stopped each policy that could not be given. */
  const [refusals, setRefusals] = useState<Record<string, string>>({});

  /** Given here while another one failed: the balances may not say so yet. */
  const [given, setGiven] = useState<string[]>([]);

  const has = useMemo(() => new Set([...balances.map((one) => one.policyId), ...given]), [balances, given]);
  const on = useMemo(() => policies.filter((one) => one.status === TimeOffPolicyStatus.Active), [policies]);
  const many = on.length > MOST_AT_ONCE;
  const found = on.filter((one) => one.name.toLowerCase().includes(words.trim().toLowerCase()));
  const categoryOf = (policy: TimeOffPolicy) => types?.find((type) => type.id === policy.leaveTypeId)?.name ?? "";
  // The categories in the company's own order; a policy whose category is not among them comes last.
  const groups = many
    ? [...(types ?? []).map((type) => ({ id: type.id, name: type.name })), { id: "", name: "" }]
        .map((type) => ({ ...type, policies: found.filter((one) => (types?.some((known) => known.id === one.leaveTypeId) ? one.leaveTypeId : "") === type.id) }))
        .filter((group) => group.policies.length > 0)
    : [{ id: "all", name: "", policies: on }];

  const userIds = useMemo(() => [userId], [userId]);
  const askImpact = useAskTimeOffAssignmentImpact();
  const ticked = Object.keys(picks);

  const without = (id: string) => (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== id));
  const tick = (id: string, on: boolean) => {
    setRefusals(without(id));
    setPicks((all) => (on ? { ...all, [id]: UNANSWERED } : Object.fromEntries(Object.entries(all).filter(([key]) => key !== id))));
  };
  const answer = (id: string, next: Partial<Answers>) => setPicks((all) => ({ ...all, [id]: { ...UNANSWERED, ...all[id], ...next } }));

  const assign = async () => {
    if (busy) return;
    setTried(true);
    if (ticked.length === 0) return;
    setBusy(true);
    const refused: Record<string, string> = {};
    const done: string[] = [];
    const why = (id: string, failure: unknown) =>
      failure instanceof Error && failure.message ? failure.message : t("failed", { policy: on.find((one) => one.id === id)?.name ?? "" });
    const known = await Promise.all(
      ticked.map((policyId) => askImpact({ policyId, userIds, effectiveFrom }).then((impact) => ({ policyId, impact }), (failure: unknown) => ({ policyId, failure }))),
    );
    // Nothing is given while a question is open: the row asks it, and the person presses again.
    if (known.some((one) => "impact" in one && one.impact.sameType && picks[one.policyId]?.switchPolicy == null)) {
      setBusy(false);
      return;
    }
    // One after another: two of one type each look at what the person has by then.
    for (const one of known) {
      if ("failure" in one) {
        refused[one.policyId] = why(one.policyId, one.failure);
        continue;
      }
      const { policyId, impact } = one;
      const { grant, switchPolicy } = picks[policyId];
      try {
        await create.mutateAsync({ policyId, userId, effectiveFrom, effectiveTo: null, firstPeriodGrant: grantToSend(grant, impact), switchPolicy: Boolean(impact.sameType && switchPolicy) });
        done.push(policyId);
      } catch (failure) {
        refused[policyId] = why(policyId, failure);
      }
    }
    if (done.length > 0) {
      invalidateBalances();
      showSuccess(t("done", { count: done.length }));
    }
    setBusy(false);
    if (Object.keys(refused).length === 0) return onCloseAction();
    setGiven((all) => [...all, ...done]);
    setPicks((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !done.includes(id))));
    setRefusals(refused);
  };

  const form = useRef<HTMLDivElement>(null);
  const changes = ticked.length + (effectiveFrom !== today ? 1 : 0);
  const discard = useConfirmDiscard({
    dirty: changes > 0,
    changes,
    busy,
    onClose: onCloseAction,
    onSave: () => submitFormIn(form),
  });
  const from = t("from", { own: firstName === null ? "yes" : "no", name: firstName ?? "" });
  const title = t("title", { own: firstName === null ? "yes" : "no", name: firstName ?? "" });

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) discard.requestClose(); }}>
        <DialogContent ref={form} frame="simple" hideClose aria-describedby={undefined} className="flex flex-col overflow-hidden p-7 sm:max-w-[640px]">
          <DialogTitle>{title}</DialogTitle>
          {on.length === 0 ? (
            <>
              <div className="flex flex-col items-center py-8 text-center">
                <Illustration scene="time-off-m" size="m" />
                <p className="mt-3.5 text-section-title text-primary">{t("noneTitle")}</p>
                <p className="mt-1.5 text-body text-secondary">{t("noneText")}</p>
                {maySeeSettings ? (
                  <Button asChild className="mt-4"><Link href="/settings/time/leave-type">{t("openSettings")}</Link></Button>
                ) : null}
              </div>
              <div className="flex justify-end">
                <DialogCancel onClick={onCloseAction}>{tCommon("actions.close")}</DialogCancel>
              </div>
            </>
          ) : (
            <form noValidate className="mt-4 flex min-h-0 flex-col" onSubmit={(event) => { event.preventDefault(); void assign(); }}>
              {many ? (
                <SearchBox value={words} onChange={setWords} searchIn={{ name: t("policies") }} aria-label={t("find")} size="md" fullWidth className="mb-3" />
              ) : null}
              <div role="group" aria-label={t("policies")} className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
                {groups.map((group) => (
                  <section key={group.id} aria-label={group.name || undefined} className="mb-3 last:mb-0">
                    {many && group.name ? <h3 className="px-1 pt-2 pb-1 text-hint font-medium text-tertiary">{group.name}</h3> : null}
                    {group.policies.map((policy) => (
                      <PolicyChoice
                        key={policy.id}
                        policy={policy}
                        already={has.has(policy.id)}
                        category={many ? "" : categoryOf(policy)}
                        ticked={policy.id in picks}
                        disabled={busy}
                        onTick={(on) => tick(policy.id, on)}
                      >
                        <PolicyQuestions
                          policy={policy}
                          userIds={userIds}
                          firstName={firstName}
                          effectiveFrom={effectiveFrom}
                          answers={picks[policy.id] ?? UNANSWERED}
                          onAnswer={(next) => answer(policy.id, next)}
                          tried={tried}
                          disabled={busy}
                        />
                        <FormError className="mt-2" message={refusals[policy.id] ?? null} />
                      </PolicyChoice>
                    ))}
                  </section>
                ))}
                {found.length === 0 && many ? (
                  <NoResults variant="panel" title={tCommon("emptyState.nothingCalled", { query: words.trim() })} />
                ) : null}
              </div>
              <FieldError>{tried && ticked.length === 0 ? t("pickPolicy") : null}</FieldError>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Label className="min-w-36">{from}</Label>
                <div className="w-60">
                  <DatePicker
                    value={effectiveFrom}
                    onChange={(iso) => iso && setEffectiveFrom(iso)}
                    clearable={false}
                    disabled={busy}
                    ariaLabel={from}
                  />
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <DialogCancel onClick={discard.requestClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="submit" loading={busy}>{t("submit", { count: ticked.length })}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};

const PolicyChoice: FC<{
  policy: TimeOffPolicy;
  already: boolean;
  category: string;
  ticked: boolean;
  disabled: boolean;
  onTick: (on: boolean) => void;
  /** What the policy asks once it is ticked. */
  children: ReactNode;
}> = ({ policy, already, category, ticked, disabled, onTick, children }) => {
  const t = useTranslations("calendar.assign");
  const tMain = useTranslations("timeOff.main");
  const tAmount = useTranslations("timeOff.amount");
  const { format } = useDayAmount();
  const quota = policy.yearlyQuota ?? 0;
  const long = longLeaveOf(policy, quota);
  return (
    <div className="border-t border-divider px-1 py-2 first-of-type:border-t-0">
    <label className={cn("flex items-center gap-3", already ? "opacity-50" : "cursor-pointer")}>
      <Checkbox checked={ticked} disabled={already || disabled} onCheckedChange={(on) => onTick(on === true)} aria-label={policy.name} />
      <PolicyMarker color={policy.color} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body font-medium text-primary">{policy.name}</span>
        <span className="truncate text-label font-normal text-tertiary">
          {t("line", {
            limit: policy.unlimitedQuota ? "none" : "set",
            amount: long ? tAmount("long", long) : format(quota),
            what: long ? tAmount("once") : tMain("amountUnit", {
              unit: unitOf(policy),
              count: quota,
              period: policy.renewalType === TimeOffPolicyRenewalType.Manual ? "ONCE" : policy.period,
            }),
            paid: policy.paid ? "yes" : "no",
          })}
        </span>
      </span>
      <span className="shrink-0 text-label font-normal text-tertiary">{already ? t("already") : category}</span>
    </label>
      {ticked && !already ? <div className="flex flex-col gap-3 pt-1 pb-1 pl-[30px] empty:hidden">{children}</div> : null}
    </div>
  );
};
