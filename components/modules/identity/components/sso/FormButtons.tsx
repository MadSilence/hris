"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";

/** The foot of a part that saves on its own. */
export const FormButtons: React.FC<{
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error: string | null;
}> = ({ onCancel, onSave, saving, error }) => {
  const t = useTranslations("common");
  return (
    <>
      <FormError message={error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>{t("actions.cancel")}</Button>
        <Button type="button" onClick={onSave} loading={saving}>{t("actions.save")}</Button>
      </div>
    </>
  );
};
