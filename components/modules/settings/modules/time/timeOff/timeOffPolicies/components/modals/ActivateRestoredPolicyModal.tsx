"use client";

import { FC, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffPolicy } from "@/models/timeOff";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { GrantChoiceField } from "../GrantChoiceField";
import { PolicyInTitle } from "../PolicyInTitle";

/**
 * Activating a policy that came back from the archive: its people missed days while it was away, and the
 * administrator says what they get for the period running now.
 */
export const ActivateRestoredPolicyModal: FC<{
  policy: TimeOffPolicy | null;
  isLoading: boolean;
  onActivate: (resume: TimeOffGrantChoice) => Promise<unknown>;
  onClose: () => void;
}> = ({ policy, isLoading, onActivate, onClose }) => {
  const t = useTranslations("timeOff");
  const [resume, setResume] = useState<TimeOffGrantChoice>("PRORATED");
  const [error, setError] = useState<string | null>(null);
  const id = policy?.id;
  useEffect(() => {
    setResume("PRORATED");
    setError(null);
  }, [id]);

  return (
    <ConfirmActionModal
      isOpen={policy !== null}
      title={t.rich("policies.restored.title", {
        name: policy?.name ?? "",
        policy: (chunks) => <PolicyInTitle color={policy?.color ?? ""}>{chunks}</PolicyInTitle>,
      })}
      description={t("policies.restored.description")}
      confirmLabel={t("policies.detail.activate")}
      isLoading={isLoading}
      errorMessage={error}
      onConfirmAction={async () => {
        setError(null);
        try {
          await onActivate(resume);
          onClose();
        } catch (e) {
          setError(messageForError(e));
        }
      }}
      onCancelAction={onClose}
    >
      <GrantChoiceField label={t("policies.restored.choice")} value={resume} onChange={setResume} />
    </ConfirmActionModal>
  );
};
