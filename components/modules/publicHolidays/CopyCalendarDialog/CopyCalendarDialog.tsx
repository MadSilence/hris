"use client";

import { useId, useRef, useState, type FC, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { FormError } from "@/components/feedback/FormError";
import { useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { readNameRefusal } from "@/components/modules/publicHolidays/CreateCalendarDialog";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";

export type CopyCalendarDialogProps = {
  /** `null` is closed. */
  calendar: HolidayCalendar | null;
  onClose: () => void;
};

/** Make a copy to edit: the way a country's holidays are changed. */
export const CopyCalendarDialog: FC<CopyCalendarDialogProps> = ({ calendar, onClose }) =>
  calendar ? <Window key={calendar.id} calendar={calendar} onClose={onClose} /> : null;

const NAME_MAX = 120;

const Window: FC<{ calendar: HolidayCalendar; onClose: () => void }> = ({ calendar, onClose }) => {
  const t = useTranslations("holidays.own");
  const router = useRouter();
  const company = useOptionalCompanyData()?.company?.name;
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const suggested = (calendar.official && company
    ? t("copyName", { name: calendar.name, company })
    : t("copyOfOwnName", { name: calendar.name })
  ).slice(0, NAME_MAX);
  // The company's name can arrive after the window opened; what is typed is never replaced.
  const [typed, setTyped] = useState<string | null>(null);
  const name = typed ?? suggested;
  // A country's calendar cannot be edited, so its copy replaces it; a copy of an own one is usually for others.
  const [move, setMove] = useState(calendar.official);
  const [tried, setTried] = useState(false);
  const copy = useHolidayMutation("copyHolidayCalendarAction");
  const refusal = readNameRefusal(copy.error, t("nameTaken"));
  const nameError = tried && !name.trim() ? t("nameRequired") : refusal.name;

  const { requestClose, confirmProps } = useConfirmDiscard({
    dirty: (typed !== null && typed !== suggested) || move !== calendar.official,
    changes: [typed !== null && typed !== suggested, move !== calendar.official].filter(Boolean).length,
    busy: copy.isPending,
    onClose,
    onSave: () => submitFormIn(box),
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!name.trim() || copy.isPending) return;
    try {
      const made = await copy.mutateAsync([calendar.id, { name: name.trim(), moveEveryone: move }]);
      onClose();
      router.push(`/settings/time/public-holidays/${made.id}`);
    } catch {
      // Shown in the window from the mutation's error.
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent ref={box} frame="simple" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <DialogTitle className="break-words">{t("copyTitle", { name: calendar.name })}</DialogTitle>
              <p className="text-body text-secondary">{calendar.official ? t("copyOfficial") : t("copyOwn")}</p>
            </div>
            <SettingsField label={t("name")} htmlFor={`${id}-name`} error={nameError}>
              <Input
                id={`${id}-name`}
                value={name}
                maxLength={NAME_MAX}
                onChange={(event) => {
                  setTyped(event.target.value);
                  copy.reset();
                }}
                aria-required
                aria-invalid={Boolean(nameError) || undefined}
                disabled={copy.isPending}
                autoFocus
              />
            </SettingsField>
            <div className="flex items-start justify-between gap-6">
              <div className="flex min-w-0 flex-col gap-0.5">
                <label htmlFor={`${id}-move`} className="text-body text-primary break-words">
                  {t("copyMove", { name: calendar.name })}
                </label>
                <span id={`${id}-move-hint`} className="text-hint text-tertiary">
                  {t("copyMoveHint", { count: calendar.peopleCount ?? 0 })}
                </span>
              </div>
              <Switch
                id={`${id}-move`}
                aria-describedby={`${id}-move-hint`}
                checked={move}
                onCheckedChange={setMove}
                disabled={copy.isPending}
              />
            </div>
            <FormError message={refusal.form} />
            <DialogFooter>
              <DialogCancel onClick={requestClose} disabled={copy.isPending} />
              <Button type="submit" loading={copy.isPending}>{t("copySubmit")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...confirmProps} />
    </>
  );
};
