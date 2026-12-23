"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { ChangeStartField } from "./ChangeStartField";
import { NO_CHOICES, PolicyChangeList, type PolicyChangeChoices } from "./PolicyChangeList";

/** Asked before a policy in use is saved: what the change does to its people, and from which day. Mounted while open. */
export const SavePolicyDialog: FC<{
  policyId: string;
  name: string;
  edited: SaveTimeOffPolicyRequest;
  /** Requests with a half day that stand while the edit stops half days; 0 when it does not. */
  halfDayRequests: number;
  planned?: { startsOn: string; choices: PolicyChangeChoices };
  saving: boolean;
  error: string | null;
  onSave: (choices: PolicyChangeChoices, startsOn: string | null) => void;
  onClose: () => void;
}> = ({ policyId, name, edited, halfDayRequests, planned, saving, error, onSave, onClose }) => {
  const t = useTranslations("timeOff.policyWizard");
  const tCommon = useTranslations("common");
  const [choices, setChoices] = useState(planned?.choices ?? NO_CHOICES);
  const [startsOn, setStartsOn] = useState<string | null>(planned?.startsOn ?? null);
  const [noDate, setNoDate] = useState(false);

  const save = () => {
    if (startsOn === "") {
      setNoDate(true);
      return;
    }
    onSave(choices, startsOn);
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent frame="simple">
        <DialogTitle>{t("save.title", { name })}</DialogTitle>
        <DialogDescription className="mt-2">{t("save.text")}</DialogDescription>
        {halfDayRequests > 0 ? (
          <InlineAlert tone="pending" className="mt-4">{t("impact.halfDays", { count: halfDayRequests })}</InlineAlert>
        ) : null}
        <ChangeStartField value={startsOn} onChange={(next) => { setStartsOn(next); setNoDate(false); }} />
        <PolicyChangeList policyId={policyId} edited={edited} choices={choices} onChange={setChoices} />
        {noDate || error ? <FormError className="mt-4" message={noDate ? t("startsOn.required") : error ?? ""} /> : null}
        <div className="mt-6 flex justify-end gap-2">
          <DialogCancel onClick={onClose} variant="secondary" disabled={saving}>{tCommon("actions.cancel")}</DialogCancel>
          <Button type="button" loading={saving} onClick={save}>{tCommon("actions.saveChanges")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
