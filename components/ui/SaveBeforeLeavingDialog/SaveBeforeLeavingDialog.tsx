"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";

/**
 * Leaving a changed editor: Save and leave is the accent button, since leaving then loses nothing; Leave without
 * saving stands apart on the left, as it throws the changes away. Esc and × keep editing.
 */
export const SaveBeforeLeavingDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  saving?: boolean;
  onKeepEditing: () => void;
  onSaveAndLeave: () => void;
  onLeaveWithoutSaving: () => void;
}> = ({ open, title, description, saving = false, onKeepEditing, onSaveAndLeave, onLeaveWithoutSaving }) => {
  const t = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onKeepEditing()}>
      <DialogContent size="sm" className="gap-4">
        <DialogHeader className="gap-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="destructive" onClick={onLeaveWithoutSaving} disabled={saving} className="sm:mr-auto">
            {t("actions.leaveWithoutSaving")}
          </Button>
          <Button type="button" variant="secondary" onClick={onKeepEditing}>
            {t("actions.keepEditing")}
          </Button>
          <Button type="button" onClick={onSaveAndLeave} aria-busy={saving} disabled={saving}>
            {t("actions.saveAndLeave")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
