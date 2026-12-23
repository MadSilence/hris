"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { FormSummary } from "@/models/forms";

/** A copy its flow or template still sends: why it stays, and the way to where it can be taken out. */
export const FormInUseDialog: React.FC<{ form: FormSummary; action: "archive" | "delete"; onClose: () => void }> = ({
  form,
  action,
  onClose,
}) => {
  const t = useTranslations("forms.page.inUse");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [place, id] = (form.usedByRef ?? "").split(":");
  const words = { place, name: form.usedBy ?? "", copy: form.name, action };
  return (
    <ConfirmActionModal
      isOpen
      title={t("title")}
      description={t("description", words)}
      cancelLabel={tCommon("actions.close")}
      confirmLabel={t("open", words)}
      confirmHidden={!id}
      onConfirmAction={() => router.push(place === "AUTOMATION" ? `/automations/${id}` : `/processes/templates/${id}`)}
      onCancelAction={onClose}
    />
  );
};
