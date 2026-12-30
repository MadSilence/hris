"use client";

import { useMemo, useRef, useState, type FC } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { TimeOffPolicyStatus, type TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useCanAccess } from "@/components/auth/useAccess";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { NoResults } from "@/components/feedback/EmptyState";
import { FormError } from "@/components/feedback/FormError";
import { Illustration } from "@/components/illustrations";
import { useLeaveTypes } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import type { TimeOffAssignmentImpactDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { SwitchPolicyDialog } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/SwitchPolicyDialog";
import { AssignGrantField, grantToSend } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/GrantChoiceField";
import { useCreateTimeOffPolicyAssignment } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useCreateTimeOffPolicyAssignment";
import { useAskTimeOffAssignmentImpact, useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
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
import { pronounSelect } from "@/models/user/pronouns";

/** More than these do not fit the window: they get a search and stand under their categories. */
const MOST_AT_ONCE = 6;

type Props = {
  userId: string;
  /** Null for the reader's own profile. */
  firstName: string | null;
  pronouns?: string | null;
  policies: TimeOffPolicy[];
  /** The person's balances, one per policy they have. */
  balances: EmployeeTimeOffBalance[];
  onCloseAction: () => void;
};

/** One policy given to one person, from their profile. Mounted while open. */
export const AssignTimeOffPolicyModal: FC<Props> = ({ userId, firstName, pronouns, policies, balances, onCloseAction }) => {
  const t = useTranslations("calendar.assign");
  const tCommon = useTranslations("common");
  const create = useCreateTimeOffPolicyAssignment();
  const invalidateBalances = useInvalidateEmployeeTimeOffBalancesQuery();
  const { data: types } = useLeaveTypes();
  // UX only: the button leads to a page this right opens.
  const maySeeSettings = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "VIEW");

  const [today] = useState(() => isoToday());
  const [policyId, setPolicyId] = useState<string | null>(null);
  const [effectiveFrom, setEffectiveFrom] = useState(today);
  const [grant, setGrant] = useState<TimeOffGrantChoice | null>(null);
  /** Set while the window about the policy they already have is open. */
  const [asking, setAsking] = useState<TimeOffAssignmentImpactDTO | null>(null);
  const [checking, setChecking] = useState(false);
  const [words, setWords] = useState("");
  const [tried, setTried] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const has = useMemo(() => new Set(balances.map((one) => one.policyId)), [balances]);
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
  const { data: impact } = useTimeOffAssignmentImpact({ policyId, userIds, effectiveFrom });
  const askImpact = useAskTimeOffAssignmentImpact();
  const busy = checking || create.isPending;
  const noHireDate = (impact?.withoutHireDate.length ?? 0) > 0;
  const noApprover = !noHireDate && (impact?.withoutApprover.length ?? 0) > 0;

  const give = async (known: TimeOffAssignmentImpactDTO, switchPolicy: boolean) => {
    if (!policyId) return;
    await create.mutateAsync({ policyId, userId, effectiveFrom, effectiveTo: null, firstPeriodGrant: grantToSend(grant, known), switchPolicy });
    invalidateBalances();
    showSuccess(t("done"));
    onCloseAction();
  };

  const assign = async () => {
    if (busy) return;
    setTried(true);
    if (!policyId) return;
    setRefusal(null);
    setChecking(true);
    try {
      const known = await askImpact({ policyId, userIds, effectiveFrom });
      if (known.sameType) setAsking(known);
      else await give(known, false);
    } catch (failure) {
      setRefusal(failure instanceof Error && failure.message ? failure.message : t("failed"));
    } finally {
      setChecking(false);
    }
  };

  const form = useRef<HTMLDivElement>(null);
  const changes = [policyId !== null, effectiveFrom !== today, grant !== null].filter(Boolean).length;
  const discard = useConfirmDiscard({
    dirty: changes > 0,
    changes,
    busy,
    onClose: onCloseAction,
    onSave: () => submitFormIn(form),
  });
  const picked = on.find((one) => one.id === policyId);
  const title = t("title", { own: firstName === null ? "yes" : "no", name: firstName ?? "" });

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) discard.requestClose(); }}>
        <DialogContent ref={form} frame="simple" size="lg" aria-describedby={undefined} className="flex flex-col overflow-hidden">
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
              <RadioGroup
                aria-label={t("policies")}
                value={policyId ?? ""}
                onValueChange={(next) => { setPolicyId(next); setGrant(null); setRefusal(null); }}
                disabled={busy}
                className="block min-h-0 flex-1 overflow-y-auto"
              >
                {groups.map((group) => (
                  <section key={group.id} aria-label={group.name || undefined} className="mb-3 last:mb-0">
                    {many && group.name ? <h3 className="px-1 pt-2 pb-1 text-hint font-medium text-tertiary">{group.name}</h3> : null}
                    {group.policies.map((policy) => (
                      <PolicyChoice key={policy.id} policy={policy} already={has.has(policy.id)} category={many ? "" : categoryOf(policy)} />
                    ))}
                  </section>
                ))}
                {found.length === 0 && many ? (
                  <NoResults variant="panel" title={tCommon("emptyState.nothingCalled", { query: words.trim() })} />
                ) : null}
              </RadioGroup>
              <FieldError>{tried && !policyId ? t("pickPolicy") : null}</FieldError>
              {noHireDate ? <InlineAlert tone="declined" className="mt-4">{t("noHireDate")}</InlineAlert> : null}
              {noApprover ? <InlineAlert tone="pending" className="mt-4">{t("noApprover")}</InlineAlert> : null}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Label className="min-w-36">{t("from", { who: firstName === null ? "you" : pronounSelect(pronouns) })}</Label>
                <div className="w-60">
                  <DatePicker
                    value={effectiveFrom}
                    onChange={(iso) => iso && setEffectiveFrom(iso)}
                    clearable={false}
                    disabled={busy}
                    ariaLabel={t("from", { who: firstName === null ? "you" : pronounSelect(pronouns) })}
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-4 empty:hidden">
                <AssignGrantField policyId={policyId} userIds={userIds} effectiveFrom={effectiveFrom} value={grant} onChange={setGrant} />
              </div>
              {refusal ? <FormError className="mt-4" message={refusal} /> : null}
              <div className="mt-5 flex justify-end gap-2">
                <DialogCancel onClick={discard.requestClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="submit" loading={busy}>{t("submit")}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
      {asking?.sameType && picked ? (
        <SwitchPolicyDialog
          same={asking.sameType}
          own={firstName === null}
          policy={picked}
          effectiveFrom={effectiveFrom}
          onAnswerAction={(switchPolicy) => give(asking, switchPolicy)}
          onCloseAction={() => setAsking(null)}
        />
      ) : null}
    </>
  );
};

const PolicyChoice: FC<{ policy: TimeOffPolicy; already: boolean; category: string }> = ({ policy, already, category }) => {
  const t = useTranslations("calendar.assign");
  const tMain = useTranslations("timeOff.main");
  const tAmount = useTranslations("timeOff.amount");
  const { format } = useDayAmount();
  const quota = policy.yearlyQuota ?? 0;
  const long = longLeaveOf(policy, quota);
  return (
    <label
      className={cn(
        "flex items-center gap-3 border-t border-divider px-1 py-2 first-of-type:border-t-0",
        already ? "opacity-50" : "cursor-pointer",
      )}
    >
      <RadioGroupItem value={policy.id} disabled={already} aria-label={policy.name} />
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
  );
};
