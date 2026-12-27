"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";

/**
 * Leaving a form with changes: Save, or a quiet Don't save, since it throws the changes away. The corner ×, Esc and a
 * click outside stay on the form with the changes; nothing closes it while a save runs.
 */
export const SaveBeforeLeavingDialog: React.FC<{
  open: boolean;
  /** How many fields differ; left out where a form cannot tell. */
  changes?: number;
  saving?: boolean;
  onKeepEditing: () => void;
  onSave: () => void;
  onDontSave: () => void;
}> = ({ open, changes, saving = false, onKeepEditing, onSave, onDontSave }) => {
  const t = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !saving && onKeepEditing()}>
      <DialogContent size="sm" hideClose={saving} role="alertdialog" className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{t("leaveDialog.title")}</DialogTitle>
          <DialogDescription>
            {changes ? t("leaveDialog.line", { count: changes }) : t("leaveDialog.lineUncounted")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onDontSave} disabled={saving} className="text-secondary">
            {t("actions.dontSave")}
          </Button>
          <Button type="button" onClick={onSave} loading={saving} loadingLabel={<span className="sr-only">{t("actions.saving")}</span>}>
            {t("actions.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
