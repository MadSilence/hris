"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import type { TimeOffAssignmentSameTypeDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { FormError } from "@/components/feedback/FormError";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import { reasonOf } from "@/lib/errors/errorMessages";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";

type Choice = "switch" | "keep";

type Props = {
  same: TimeOffAssignmentSameTypeDTO;
  /** The reader is given the policy themself. */
  own?: boolean;
  /** The policy being assigned. */
  policy: { name: string; unlimitedQuota: boolean };
  effectiveFrom: string;
  /** Assigns; a rejection leaves the window open with the choice made. */
  onAnswerAction: (switchPolicy: boolean) => Promise<void>;
  onCloseAction: () => void;
};

/** Asked after Assign about people who already have a policy of the same type. Mounted while open. */
export const SwitchPolicyDialog: FC<Props> = ({ same, own = false, policy, effectiveFrom, onAnswerAction, onCloseAction }) => {
  const t = useTranslations("timeOff.policies.switchPolicy");
  const tAmount = useTranslations("timeOff.amount");
  const tAssign = useTranslations("calendar.assign");
  const formatDate = useDateFormatter();
  const { args } = useDayAmount();
  const [choice, setChoice] = useState<Choice>("switch");
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const several = same.people > 1;
  const name = several ? null : (same.person?.firstName ?? null);
  const held = same.policies.join(", ");

  const title = () => {
    if (several || (!own && !name)) return t("titleMany", { count: same.people });
    return own ? t("titleOwn", { policy: held }) : t("title", { name: name ?? "", policy: held });
  };
  const comesAlong = () => {
    if (several && !policy.unlimitedQuota) return t("leftMany");
    if (!same.left) return t("startsOn", { date: formatDate(effectiveFrom, { style: "medium" }) });
    const amount = tAmount(same.unit === TimeOffPolicyUnit.Hours ? "hours" : "days", args(same.left));
    return same.left > 0 ? t("left", { count: same.left, amount }) : t("debt", { amount });
  };
  const keeps = () => {
    if (own) return t("keepOwn");
    return name ? t("keepLine", { name }) : t("keepMany");
  };

  const answer = async () => {
    if (busy) return;
    setBusy(true);
    setRefusal(null);
    try {
      await onAnswerAction(choice === "switch");
    } catch (failure) {
      setRefusal(reasonOf(failure) ?? tAssign("failed", { policy: policy.name }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onCloseAction(); }}>
      <DialogContent frame="simple" size="md">
        <form noValidate onSubmit={(event) => { event.preventDefault(); void answer(); }}>
          <DialogTitle className="line-clamp-2 break-words">{title()}</DialogTitle>
          <DialogDescription className="mt-2 break-words">{t("question", { policy: policy.name })}</DialogDescription>
          <RadioGroup
            aria-label={t("question", { policy: policy.name })}
            value={choice}
            onValueChange={(next) => setChoice(next as Choice)}
            disabled={busy}
            className="mt-6 gap-3"
          >
            <ChoiceCard value="switch" picked={choice === "switch"} title={t("switch")} line={comesAlong()} />
            <ChoiceCard value="keep" picked={choice === "keep"} title={t("keep")} line={keeps()} />
          </RadioGroup>
          <FormError message={refusal} className="mt-4" />
          <DialogFooter className="mt-8">
            <DialogCancel onClick={onCloseAction} disabled={busy} />
            <Button type="submit" loading={busy}>{t(choice === "switch" ? "submit" : "keep")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const ChoiceCard: FC<{ value: Choice; picked: boolean; title: string; line: string }> = ({ value, picked, title, line }) => (
  <label className={cn("flex cursor-pointer items-start gap-3 rounded-card border p-4", picked ? "border-accent bg-accent-subtle" : "border-divider")}>
    <RadioGroupItem value={value} className="mt-0.5" aria-label={title} aria-describedby={`switch-policy-${value}`} />
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-body font-semibold text-primary">{title}</span>
      <span id={`switch-policy-${value}`} className="text-body text-secondary">{line}</span>
    </span>
  </label>
);
