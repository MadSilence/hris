"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { useAdjustPolicyBalances } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useAdjustPolicyBalances";
import { belowAllowed } from "@/components/modules/timeOff/lib/leaveWords";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { isoToday } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";

/** One change to the balances of the ticked people, each with what it comes to. Mounted while open. */
export const AdjustBalancesDialog: FC<{
  policyId: string;
  policyName: string;
  color: string;
  unit: TimeOffPolicyUnit;
  people: TimeOffPolicyAssignment[];
  onDone: () => void;
  onClose: () => void;
}> = ({ policyId, policyName, color, unit, people, onDone, onClose }) => {
  const t = useTranslations("timeOff.policyPeople.adjust");
  const tPeople = useTranslations("timeOff.policyPeople");
  const tCommon = useTranslations("common");
  const tLeave = useTranslations("leave");
  const adjust = useAdjustPolicyBalances();
  const [sign, setSign] = useState<"plus" | "minus">("plus");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [today] = useState(() => isoToday());
  const [date, setDate] = useState(today);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const days = Number(amount) || 0;
  const change = sign === "plus" ? days : -days;
  const changes = [amount !== "", reason !== "", date !== today].filter(Boolean).length;
  const close = () => {
    if (adjust.isPending) return;
    if (changes > 0) setLeaving(true);
    else onClose();
  };

  const save = async () => {
    setTried(true);
    setError(null);
    if (days <= 0 || !reason.trim() || !date) return;
    try {
      const result = await adjust.mutateAsync({
        policyId,
        userIds: people.map((one) => one.userId),
        adjustmentAmount: change,
        reason: reason.trim(),
        effectiveDate: date,
      });
      showSuccess(t(result.skippedUserIds.length > 0 ? "doneSkipped" : "done", { count: result.adjusted, skipped: result.skippedUserIds.length }));
      onDone();
    } catch (failure) {
      setError(messageForError(failure));
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[560px]">
          <DialogTitle className="flex min-w-0 items-center gap-2 pr-8">
            <span className="shrink-0">{t("title")}</span>
            <PolicyMarker color={color} />
            <span className="truncate">{policyName}</span>
          </DialogTitle>
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!adjust.isPending) void save();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsField label={t("amount", { unit })} error={tried && days <= 0 ? t("amountMissing", { unit }) : null}>
                <div className="flex gap-2">
                  <SegmentedControl
                    aria-label={t("direction")}
                    fill={false}
                    value={sign}
                    onChange={setSign}
                    options={[{ value: "plus", label: "+" }, { value: "minus", label: "−" }]}
                  />
                  <DecimalInput aria-label={t("amount", { unit })} value={amount} onValueChange={setAmount} autoFocus />
                </div>
              </SettingsField>
              <SettingsField label={t("date")}>
                <DatePicker ariaLabel={t("date")} value={date} onChange={setDate} />
              </SettingsField>
            </div>
            <SettingsField label={t("reason")} htmlFor="adjust-reason" error={tried && !reason.trim() ? t("reasonMissing") : null} hint={t("reasonHint")}>
              <Input id="adjust-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
            </SettingsField>
            <table className="w-full text-body">
              <thead>
                <tr className="text-hint text-tertiary">
                  <th scope="col" className="py-2 text-left font-medium">{t("people", { count: people.length })}</th>
                  <th scope="col" className="py-2 text-right font-medium">{t("now")}</th>
                  <th scope="col" className="w-28 py-2 text-right font-medium">{t("after")}</th>
                </tr>
              </thead>
              <tbody>
                {people.map((one) => {
                  const left = one.balance?.left;
                  const known = left !== null && left !== undefined;
                  const below = known ? belowAllowed(left + change, change, one.balance?.lowestAllowed) : 0;
                  return (
                    <tr key={one.id} className="border-t border-divider">
                      <td className="max-w-0 py-2.5 pr-3 text-primary">
                        <span className="block truncate">{one.person?.name ?? tPeople("unnamed")}</span>
                        {below > 0 && (
                          <span role="status" className="block text-hint text-status-pending-text">
                            {tLeave("belowAllowed", { count: below, unit: unit === TimeOffPolicyUnit.Hours ? "hours" : "days" })}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-right text-secondary tabular-nums">{known ? tPeople("amount", { count: left, unit }) : "—"}</td>
                      <td className="py-2.5 text-right font-medium text-primary tabular-nums">{known ? tPeople("amount", { count: left + change, unit }) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <FormError message={error} />
            <DialogFooter>
              <DialogCancel onClick={close} type="button" variant="secondary" disabled={adjust.isPending}>{tCommon("actions.cancel")}</DialogCancel>
              <Button type="submit" loading={adjust.isPending}>{tCommon("actions.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        changes={changes}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        onSaveAction={() => void save()}
      />
    </>
  );
};
