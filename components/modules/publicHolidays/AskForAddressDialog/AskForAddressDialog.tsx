"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { HolidayPerson } from "@/models/publicHolidays/holidayCalendars";

export type AskForAddressDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  people: HolidayPerson[];
};

/** Asks people without a home address to add one. */
export const AskForAddressDialog: FC<AskForAddressDialogProps> = ({ open, onOpenChange, people }) => {
  const t = useTranslations("holidays.ask");
  const ask = useHolidayMutation("askForAddressAction");

  const change = (next: boolean) => {
    if (ask.isPending) return;
    ask.reset();
    onOpenChange(next);
  };
  const send = () => {
    const count = people.length;
    ask.mutate([people.map((person) => person.id)], {
      onSuccess: () => {
        onOpenChange(false);
        showSuccess(t("asked", { n: count }));
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent frame="simple">
        <DialogHeader className="gap-3">
          <DialogTitle>{t("title", { n: people.length })}</DialogTitle>
          <DialogDescription>{t("text")}</DialogDescription>
        </DialogHeader>
        <ScrollFade className="mt-4 max-h-[50vh]">
          <ul className="divide-y divide-divider">
            {people.map((person) => (
              <li key={person.id} className="flex min-h-[52px] items-center gap-3 py-1.5">
                <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={32} />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-body font-medium break-words text-primary">{person.name}</span>
                  {person.jobName && <span className="text-hint text-tertiary">{person.jobName}</span>}
                </span>
              </li>
            ))}
          </ul>
        </ScrollFade>
        {ask.error && <FieldError className="mt-4">{messageForError(ask.error)}</FieldError>}
        <DialogFooter className="mt-5">
          <DialogCancel onClick={() => change(false)} disabled={ask.isPending} />
          <Button type="button" onClick={send} loading={ask.isPending} disabled={people.length === 0}>
            {t("confirm", { n: people.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
