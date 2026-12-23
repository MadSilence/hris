"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { freeCopyName } from "@/lib/copyName";
import { PolicyInTitle } from "../../PolicyInTitle";

/** Names the copy of a policy. Mounted while open. */
export const DuplicateTimeOffPolicyModal: FC<{
  name: string;
  color: string;
  isLoading?: boolean;
  /** Names its siblings already have: the offered name is the first copy name that is free. */
  takenNames?: string[];
  errorMessage?: string | null;
  onCancelAction: () => void;
  onConfirmAction: (name: string) => void;
}> = ({ name: source, color, isLoading = false, takenNames = [], errorMessage, onCancelAction, onConfirmAction }) => {
  const t = useTranslations("timeOff.policyPage.duplicate");
  const tCommon = useTranslations("common");
  const [name, setName] = useState(() => freeCopyName(t("copyName", { name: source }), takenNames));
  const [tried, setTried] = useState(false);
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isLoading) onCancelAction(); }}>
      <DialogContent aria-describedby={undefined} hideClose className="sm:max-w-lg">
        <DialogTitle className="break-words">
          {t.rich("title", { name: source, policy: (chunks) => <PolicyInTitle color={color}>{chunks}</PolicyInTitle> })}
        </DialogTitle>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (!isLoading && name.trim()) onConfirmAction(name.trim());
          }}
        >
          <SettingsField
            label={t("name")}
            htmlFor="duplicate-policy-name"
            hint={t("hint", { name: source })}
            error={tried && !name.trim() ? tCommon("validation.enterName") : null}
          >
            <Input id="duplicate-policy-name" autoFocus value={name} disabled={isLoading} onChange={(event) => setName(event.target.value)} />
          </SettingsField>
          <FormError message={errorMessage} />
          <DialogFooter>
            <DialogCancel onClick={onCancelAction} type="button" variant="secondary" disabled={isLoading}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={isLoading}>{tCommon("actions.duplicate")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
