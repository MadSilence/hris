"use client";

import { useTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
import { dateToISO } from "@/lib/date";

import { FC, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ShieldCheckIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";


import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { DatePicker } from "@/components/ui/DatePicker";

import { useCreateTimeOffPolicyAssignment } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useCreateTimeOffPolicyAssignment";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { TimeOffPolicyStatus, TimeOffPolicyUnit, type TimeOffGrantChoice, type TimeOffLeftoverCarryover } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { EmployeeTimeOffBalance, TimeOffPolicy } from "@/models/timeOff";
import { AssignGrantField, AssignMoveField } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/GrantChoiceField";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { FieldError } from "@/components/desact/field-error";
import { InlineAlert } from "@/components/desact/alert";

type Props = {
  isOpen: boolean;
  userId: string;
  policies: TimeOffPolicy[];
  /** The person's existing balances — one per active assignment, so they double as "already on". */
  balances: EmployeeTimeOffBalance[];
  onCloseAction: () => void;
};


/**
 * Assigning a policy from the person's card rather than from the policy's own settings page. The
 * backend grants the opening balance as part of the same transaction, so the person can request
 * time off the moment this closes — which is why the balances list is refetched on success.
 */
export const AssignTimeOffPolicyModal: FC<Props> = ({
  isOpen,
  userId,
  policies,
  balances,
  onCloseAction,
}) => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const createMutation = useCreateTimeOffPolicyAssignment();
  const invalidateBalances = useInvalidateEmployeeTimeOffBalancesQuery();

  const [policyId, setPolicyId] = useState("");
  const [today] = useState(() => dateToISO(new Date()));
  const [effectiveFrom, setEffectiveFrom] = useState(today);
  const [grant, setGrant] = useState<TimeOffGrantChoice | null>(null);
  const [move, setMove] = useState<TimeOffLeftoverCarryover | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  // A draft or archived policy cannot be assigned, and the backend rejects a second active
  // assignment to the same policy — so both are filtered out here instead of failing on submit.
  const assignedPolicyIds = useMemo(
    () => new Set(balances.map((b) => b.policyId)),
    [balances],
  );

  const available = useMemo(
    () =>
      policies.filter(
        (p) => p.status === TimeOffPolicyStatus.Active && !assignedPolicyIds.has(p.id),
      ),
    [policies, assignedPolicyIds],
  );

  const selected = available.find((p) => p.id === policyId);

  const userIds = useMemo(() => [userId], [userId]);
  // What this assignment would produce, asked before it is made. Two things can be wrong with the
  // pair while both halves look right: the approval chain resolves to nobody for this person, and an
  // anniversary policy has no hire date to anchor on. Neither is visible on the policy screen.
  const { data: impact } = useTimeOffAssignmentImpact({
    policyId: policyId || null,
    userIds,
    effectiveFrom,
  });
  const chainWontResolve = (impact?.withoutApprover.length ?? 0) > 0;
  const noHireDate = (impact?.withoutHireDate.length ?? 0) > 0;

  const quotaLabel = selected
    ? selected.unlimitedQuota
      ? t("balances.unlimited")
      : selected.yearlyQuota !== null
        ? t(selected.unit === TimeOffPolicyUnit.Hours ? "assign.quotaPerYearFullWeek" : "assign.quotaPerYear", {
            amount: String(selected.yearlyQuota),
            unit: selected.unit === TimeOffPolicyUnit.Hours ? t("units.hoursShort") : t("units.daysShort"),
          })
 : ""
 : "";

  const handleSubmit = async () => {
    if (createMutation.isPending) return;
    setTried(true);
    if (!policyId) return;
    setError(null);
    try {
      await createMutation.mutateAsync({
        policyId,
        userId,
        effectiveFrom,
        effectiveTo: null,
        firstPeriodGrant: grant,
        moveLeftover: move,
      });
      invalidateBalances();
      onCloseAction();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("assign.failed"));
    }
  };

  const leaveFormRef = useRef<HTMLDivElement>(null);
  const discard = useConfirmDiscard({
    dirty: policyId !== "" || effectiveFrom !== today || grant !== null || move !== null,
    busy: createMutation.isPending,
    onClose: onCloseAction,
    onSave: () => submitFormIn(leaveFormRef),
  });

  return (
    <>
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) discard.requestClose(); }}>
      <DialogContent ref={leaveFormRef} className="overflow-hidden p-0">
        <DialogHeader className="border-b border-divider bg-subtle/40 px-6 py-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-popover border border-divider bg-card text-secondary">
              <Icon icon={ShieldCheckIcon} />
            </div>
            <div>
              <DialogTitle className="text-section-title">{t("assign.title")}</DialogTitle>
              <DialogDescription>
                {t("assign.description")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form noValidate className="grid gap-6" onSubmit={(e) => { e.preventDefault(); void handleSubmit(); }}>
          <div className="space-y-4 px-6 py-5">
            {available.length === 0 ? (
              <p className="rounded-card border border-dashed border-divider px-4 py-8 text-center text-body text-tertiary">
                {policies.length === 0
                  ? t("assign.noPolicies")
                  : t("assign.allAssigned")}
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <RequiredLabel className="text-hint" required>{t("assign.policy")}</RequiredLabel>
                  <SearchableSelect
                    options={available.map((p) => ({ value: p.id, label: p.name, icon: <PolicyMarker color={p.color} /> }))}
                    value={policyId || null}
                    onChange={(v) => {
                      setPolicyId(v ?? "");
                      setGrant(null);
                      setMove(null);
                    }}
                    placeholder={t("assign.selectPolicy")}
                    disabled={createMutation.isPending}
                    clearable={false}
                  />
                  <FieldError>{tried && !policyId ? t("assign.pickPolicy") : null}</FieldError>
                </div>

                {noHireDate && (
                  <InlineAlert tone="declined">
                    {t("assign.noHireDate")}
                  </InlineAlert>
                )}

                {chainWontResolve && !noHireDate && (
                  <InlineAlert tone="pending">
                    {t("assign.noApprover")}
                  </InlineAlert>
                )}

                <div className="space-y-1.5">
                  <Label className="text-hint">{t("assign.effectiveFrom")}</Label>
                  <DatePicker
                    value={effectiveFrom}
                    onChange={(iso) => iso && setEffectiveFrom(iso)}
                    clearable={false}
                    disabled={createMutation.isPending}
                    ariaLabel={t("assign.effectiveFrom")}
                  />
                </div>

                <AssignGrantField policyId={policyId || null} userIds={userIds} effectiveFrom={effectiveFrom} value={grant} onChange={setGrant} />
                <AssignMoveField policyId={policyId || null} userIds={userIds} effectiveFrom={effectiveFrom} value={move} onChange={setMove} />

                <div className="flex items-center justify-between rounded-card border border-divider bg-subtle/40 px-4 py-3 text-body">
                  <span className="text-tertiary">{t("assign.yearlyEntitlement")}</span>
                  <span className="font-medium text-primary">{quotaLabel}</span>
                </div>
              </>
            )}

            {error && <FormError message={error} />}
          </div>

          <div className="flex justify-end gap-2 border-t border-divider px-6 py-4">
            <DialogCancel onClick={discard.requestClose} disabled={createMutation.isPending}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="submit"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? t("assign.assigning") : t("assign.submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};

export default AssignTimeOffPolicyModal;
