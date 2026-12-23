"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useShortDates } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import type { TimeOffPolicyPlannedChange } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useRemoveTimeOffPolicyPlannedChange } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyPlannedChange";

/** A change of the policy waiting for its day. The policy takes no other edit until it is made or removed. */
export const PlannedChangeBanner: FC<{
  policyId: string;
  planned: TimeOffPolicyPlannedChange & { startsOn: string };
  canManage: boolean;
  onEdit: () => void;
}> = ({ policyId, planned, canManage, onEdit }) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const remove = useRemoveTimeOffPolicyPlannedChange();
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const date = dates.date(planned.startsOn);

  return (
    <>
      <InlineAlert
        icon={Calendar03Icon}
        className="mt-3"
        title={t("policies.planned.title", { date })}
        action={
          canManage ? (
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={onEdit}>{t("policies.planned.edit")}</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setIsRemoveOpen(true)}>{tCommon("actions.remove")}</Button>
            </div>
          ) : undefined
        }
      >
        {t("policies.planned.text", { hasPerson: planned.plannedByName ? "yes" : "no", person: planned.plannedByName ?? "" })}
      </InlineAlert>
      <ConfirmActionModal
        isOpen={isRemoveOpen}
        title={t("policies.planned.removeTitle")}
        description={t("policies.planned.removeText", { date })}
        confirmLabel={tCommon("actions.remove")}
        isLoading={remove.isPending}
        errorMessage={error}
        onConfirmAction={async () => {
          setError(null);
          try {
            await remove.mutateAsync(policyId);
            setIsRemoveOpen(false);
          } catch (e) {
            setError(messageForError(e));
          }
        }}
        onCancelAction={() => {
          setIsRemoveOpen(false);
          setError(null);
        }}
      />
    </>
  );
};
