"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useDisplayLocale } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { useRemoveTimeOffPolicyPlannedChange } from "../../hooks/useTimeOffPolicyPlannedChange";
import type { WizardStepId } from "../wizard";

/** Changes of a policy in use that somebody kept back: people have the old rules until these are saved. */
export const NotLiveYet: FC<{ policyId: string; changed: readonly WizardStepId[]; onReview: () => void }> = ({ policyId, changed, onReview }) => {
  const t = useTranslations("timeOff.policyPage.notLive");
  const tSteps = useTranslations("timeOff.policyWizard.steps");
  const locale = useDisplayLocale();
  const remove = useRemoveTimeOffPolicyPlannedChange();
  const [asking, setAsking] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const discard = async () => {
    setRefusal(null);
    try {
      await remove.mutateAsync(policyId);
    } catch (failure) {
      setRefusal(messageForError(failure));
    }
  };
  return (
    <section aria-label={t("label")} className="mb-6 flex flex-wrap items-center gap-3 rounded-card bg-accent-subtle py-3 pr-3 pl-4.5">
      <span aria-hidden className="size-2 shrink-0 rounded-pill bg-accent" />
      <p className="min-w-0 flex-1 text-body text-secondary">
        {t.rich("line", {
          count: changed.length,
          steps: new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(changed.map((one) => tSteps(one))),
          b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
        })}
      </p>
      <Button type="button" variant="secondary" onClick={() => setAsking(true)}>{t("discard")}</Button>
      <Button type="button" onClick={onReview}>{t("review")}</Button>
      <ConfirmActionModal
        isOpen={asking}
        title={t("discardTitle", { count: changed.length })}
        description={t("discardText")}
        confirmLabel={t("discard")}
        isLoading={remove.isPending}
        errorMessage={refusal}
        onConfirmAction={() => void discard()}
        onCancelAction={() => { setAsking(false); setRefusal(null); }}
      />
    </section>
  );
};
