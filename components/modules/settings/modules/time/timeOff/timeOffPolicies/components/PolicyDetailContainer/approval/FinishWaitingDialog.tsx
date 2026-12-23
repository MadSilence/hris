"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffPolicyChangeImpactDTO } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { PolicyInTitle } from "../../PolicyInTitle";
import { FinishedRequests } from "../../wizard";

/** Asked before a new chain is saved, when it leaves waiting requests with nobody to approve them. */
export const FinishWaitingDialog: FC<{
  name: string;
  color: string;
  impact: TimeOffPolicyChangeImpactDTO;
  saving: boolean;
  error: string | null;
  onSave: (approveRequestIds: string[]) => void;
  onClose: () => void;
}> = ({ name, color, impact, saving, error, onSave, onClose }) => {
  const t = useTranslations("timeOff.policyWizard");
  const tCommon = useTranslations("common");
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent frame="simple" className="sm:max-w-[560px]">
        <DialogTitle className="pr-8">
          {t.rich("save.title", { name, policy: (chunks) => <PolicyInTitle color={color}>{chunks}</PolicyInTitle> })}
        </DialogTitle>
        <DialogDescription className="mt-2">{t("save.booked")}</DialogDescription>
        <div className="mt-5 space-y-5">
          <FinishedRequests items={impact.completed} picked={picked} onPick={setPicked} />
          {impact.notShown > 0 ? (
            <p className="text-hint text-tertiary">{t("changesList.notShown", { count: impact.notShown })}</p>
          ) : null}
        </div>
        {error ? <FormError className="mt-4" message={error} /> : null}
        <div className="mt-6 flex justify-end gap-2">
          <DialogCancel onClick={onClose} variant="secondary" disabled={saving}>{tCommon("actions.cancel")}</DialogCancel>
          <Button type="button" loading={saving} onClick={() => onSave(picked)}>{tCommon("actions.saveChanges")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
