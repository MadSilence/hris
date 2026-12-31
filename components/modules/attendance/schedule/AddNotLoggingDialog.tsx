"use client";

import { useEffect, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { PersonFace } from "@/components/ui/PersonLine";
import { UserPickerField, type PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { displayName } from "@/models/user/personName";

/** Picks the people who will not log hours. Nothing is written here: the page's Save does it. */
export const AddNotLoggingDialog: FC<{
  open: boolean;
  onClose: () => void;
  /** People already on the list, never added twice. */
  listed: ReadonlySet<string>;
  onAdd: (people: PickedUser[]) => void;
}> = ({ open, onClose, listed, onAdd }) => {
  const t = useTranslations("attendance.workingHours");
  const tCommon = useTranslations("common");
  const [picked, setPicked] = useState<PickedUser[]>([]);

  useEffect(() => {
    if (open) setPicked([]);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent unsaved={picked.length > 0} aria-describedby={undefined} size="sm">
        <DialogHeader>
          <DialogTitle>{t("addPeople")}</DialogTitle>
        </DialogHeader>
        <UserPickerField
          value={null}
          aria-label={t("find")}
          placeholder={t("find")}
          onChange={(person) => {
            if (!person || listed.has(person.id)) return;
            setPicked((before) => (before.some((one) => one.id === person.id) ? before : [...before, person]));
          }}
          noteFor={(id) => (listed.has(id) ? t("alreadyListed") : null)}
        />
        {picked.length > 0 && (
          <ul className="flex flex-col">
            {picked.map((person) => (
              <li key={person.id} className="flex min-h-10 items-center gap-2.5">
                <PersonFace person={person} />
                <span className="min-w-0 flex-1 truncate text-body text-primary">{displayName(person)}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("takeOff", { name: displayName(person) })}
                  onClick={() => setPicked((before) => before.filter((one) => one.id !== person.id))}
                >
                  <Icon icon={Cancel01Icon} size="sm" className="text-tertiary" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <DialogCancel onClick={onClose}>{tCommon("actions.cancel")}</DialogCancel>
          {picked.length > 0 && (
            <Button
              type="button"
              onClick={() => {
                onAdd(picked);
                onClose();
              }}
            >
              {tCommon("actions.add")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
