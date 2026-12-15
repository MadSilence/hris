"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";

/**
 * Leaving a form with changes. Save is the accent, since leaving then loses nothing; Don't save is a quiet ghost set
 * apart on the left, as it throws the changes away. Esc keeps editing; nothing closes it while a save runs.
 */
export const SaveBeforeLeavingDialog: React.FC<{
  open: boolean;
  /** What was changed, as the reader knows it; without it the line only asks to save. */
  name?: string;
  saving?: boolean;
  onKeepEditing: () => void;
  onSave: () => void;
  onDontSave: () => void;
}> = ({ open, name, saving = false, onKeepEditing, onSave, onDontSave }) => {
  const t = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !saving && onKeepEditing()}>
      <DialogContent size="sm" hideClose role="alertdialog">
        <DialogHeader className="pr-0">
          <DialogTitle>{t("leaveDialog.title")}</DialogTitle>
          <DialogDescription>
            {name ? t("leaveDialog.line", { name }) : t("leaveDialog.lineUnnamed")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          {/* The ghost's text lines up with the title, not its own padding. */}
          <Button
            type="button"
            variant="ghost"
            onClick={onDontSave}
            disabled={saving}
            className="text-secondary sm:mr-auto sm:-ml-3"
          >
            {t("actions.dontSave")}
          </Button>
          <Button type="button" variant="secondary" onClick={onKeepEditing} disabled={saving}>
            {t("actions.keepEditing")}
          </Button>
          <Button type="button" onClick={onSave} loading={saving} loadingLabel={t("actions.saving")}>
            {t("actions.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
