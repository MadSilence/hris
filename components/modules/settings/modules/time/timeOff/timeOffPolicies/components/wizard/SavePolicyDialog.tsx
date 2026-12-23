"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ChoiceRows } from "@/components/ui/ChoiceRows";
import { DatePicker } from "@/components/ui/DatePicker";
import { dateToISO } from "@/lib/date";
import { useTimeOffPolicyChangeImpact } from "../../hooks/useTimeOffPolicyChangeImpact";
import { PolicyInTitle } from "../PolicyInTitle";
import { NO_CHOICES, PolicyChangeList, type PolicyChangeChoices, type YearlyDays } from "./PolicyChangeList";

const tomorrow = () => {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  return dateToISO(day);
};

/** Asked before a policy in use is saved: only what the change needs, and from which day. Mounted while open. */
export const SavePolicyDialog: FC<{
  policyId: string;
  name: string;
  color: string;
  edited: SaveTimeOffPolicyRequest;
  /** What people get now. */
  was: YearlyDays;
  planned?: { startsOn: string; choices: PolicyChangeChoices };
  saving: boolean;
  error: string | null;
  onSave: (choices: PolicyChangeChoices, startsOn: string | null) => void;
  onClose: () => void;
}> = ({ policyId, name, color, edited, was, planned, saving, error, onSave, onClose }) => {
  const t = useTranslations("timeOff.policyWizard");
  const tCommon = useTranslations("common");
  const impact = useTimeOffPolicyChangeImpact(policyId, edited);
  const [choices, setChoices] = useState(planned?.choices ?? NO_CHOICES);
  // Null is today, "" a day not picked yet.
  const [startsOn, setStartsOn] = useState<string | null>(planned?.startsOn ?? null);
  const [noDate, setNoDate] = useState(false);

  const pickDay = (day: string | null) => {
    setStartsOn(day);
    setNoDate(false);
  };
  const save = () => {
    if (startsOn === "") setNoDate(true);
    else onSave(choices, startsOn);
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent frame="simple" className="sm:max-w-[560px]">
        <DialogTitle className="pr-8">
          {t.rich("save.title", { name, policy: (chunks) => <PolicyInTitle color={color}>{chunks}</PolicyInTitle> })}
        </DialogTitle>
        <DialogDescription className="mt-2">
          {impact.data ? t("save.people", { count: impact.data.people }) : t("save.booked")}
        </DialogDescription>
        {impact.isLoading ? (
          <Skeleton className="mt-5 h-24 w-full" />
        ) : impact.error || !impact.data ? (
          <ErrorState compact error={impact.error} title={t("changesList.loadError")} onRetry={() => void impact.refetch()} />
        ) : (
          <PolicyChangeList impact={impact.data} edited={edited.policy} was={was} choices={choices} onChange={setChoices} />
        )}
        <ChoiceRows
          className="mt-5"
          label={t("startsOn.label")}
          value={startsOn === null ? "today" : "later"}
          onChange={(when) => pickDay(when === "today" ? null : startsOn ?? "")}
          options={[
            { value: "today", label: t("startsOn.today") },
            {
              value: "later",
              label: t("startsOn.later"),
              hint: t("startsOn.hint"),
              field: (
                <DatePicker
                  value={startsOn ?? ""}
                  onChange={pickDay}
                  min={tomorrow()}
                  clearable={false}
                  ariaLabel={t("startsOn.date")}
                  invalid={noDate}
                  className="max-w-56 bg-card"
                />
              ),
            },
          ]}
        />
        {noDate || error ? <FormError className="mt-4" message={noDate ? t("startsOn.required") : error ?? ""} /> : null}
        <div className="mt-6 flex justify-end gap-2">
          <DialogCancel onClick={onClose} variant="secondary" disabled={saving}>{tCommon("actions.cancel")}</DialogCancel>
          <Button type="button" loading={saving} onClick={save}>{tCommon("actions.saveChanges")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
