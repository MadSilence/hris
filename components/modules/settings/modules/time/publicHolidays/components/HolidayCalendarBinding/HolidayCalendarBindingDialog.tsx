"use client";

import React, { useMemo, useState } from "react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { ErrorState } from "@/components/feedback/ErrorState";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { Skeleton } from "@/components/desact/skeleton";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import {
  usePreviewHolidayCalendarBinding,
  useSetHolidayCalendarBinding,
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/useHolidayCalendarBinding";
import { usePublicHolidayCalendars } from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { HolidayCalendarBinding, HolidayCalendarBindingKind } from "@/models/publicHolidays/binding";
import { previewLines } from "./bindingCopy";

type Props = {
  isOpen: boolean;
  onRequestCloseAction: () => void;
  kind: HolidayCalendarBindingKind;
  refId: string | null;
  /** "Berlin", or "the Company" for the default — the dialog's title names it. */
  placeName: string;
  current: HolidayCalendarBinding | undefined;
};

const NONE = "__none__";

/**
 * Choose a calendar, review what it does to the people who work here, apply. The preview is required:
 * nobody's calendar changes before the counts have been seen.
 */
export const HolidayCalendarBindingDialog: React.FC<Props> = ({
  isOpen,
  onRequestCloseAction,
  kind,
  refId,
  placeName,
  current,
}) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const keepOwnNames = (people: { name?: string | null }[]) =>
    people.map((p) => p.name ?? t("binding.dialog.unnamed")).join(", ");
  const calendarList = usePublicHolidayCalendars();
  // An archived calendar takes nobody new; an inactive one may be bound and activated later.
  const calendars = useMemo(
    () => (calendarList.data ?? [])
      .filter((c) => c.status !== PublicHolidayCalendarStatus.Archived)
      .map((c) => ({ id: c.id, name: c.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [calendarList.data],
  );
  // Mounted only while open, so every opening starts from the binding as it is; a refetch keeps the choice.
  const [choice, setChoice] = useState<string>(current?.calendarId ?? NONE);
  const preview = usePreviewHolidayCalendarBinding();
  const apply = useSetHolidayCalendarBinding();
  const { reset: resetPreview } = preview;

  const calendarId = choice === NONE ? null : choice;
  // A paused binding (its calendar went away) is repaired by choosing again, even the same one.
  const unchanged = calendarId === (current?.calendarId ?? null) && current?.ruleStatus !== "PAUSED";
  const busy = preview.isPending || apply.isPending;
  const error = preview.error ?? apply.error;

  const onReview = () => {
    // The same calendar again: nothing to review, and the dialog closes as if it had been set.
    if (unchanged) {
      onRequestCloseAction();
      return;
    }
    preview.mutate({ kind, refId, calendarId });
  };
  // A refusal is shown in the dialog, which stays open with the choice made.
  const onApply = () => {
    apply.mutate({ kind, refId, calendarId }, {
      onSuccess: () => {
        showSuccess(calendarId ? t("binding.dialog.set") : t("binding.dialog.removed"));
        onRequestCloseAction();
      },
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !busy && onRequestCloseAction()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon icon={Calendar03Icon} />
            {t("binding.dialog.title", { place: placeName })}
          </DialogTitle>
          <DialogDescription>
            {t("binding.dialog.description")}
          </DialogDescription>
        </DialogHeader>

        <FormError message={error ? messageForError(error) : null} />

        {preview.data === undefined && calendarList.error ? (
          // Offering only None here would read as "there are no calendars" and let someone unbind by mistake.
          <ErrorState error={calendarList.error} compact onRetry={() => void calendarList.refetch()} />
        ) : preview.data === undefined && calendarList.isLoading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={`binding-choice-skel-${i}`} className="h-11 w-full" />
            ))}
          </div>
        ) : preview.data === undefined ? (
          <RadioGroup
            value={choice}
            onValueChange={setChoice}
            className="max-h-72 gap-2 overflow-y-auto"
            aria-label={t("binding.dialog.choiceAria")}
          >
            {calendars.map((c) => (
              <Choice key={c.id} value={c.id} label={c.name} selected={choice === c.id} />
            ))}
            <Choice value={NONE} label={tCommon("values.none")} selected={choice === NONE} muted />
          </RadioGroup>
        ) : (
          <div className="space-y-2" data-test="binding-preview">
            {previewLines(preview.data, current?.calendarName ?? null, t).map((line) => (
              <p key={line} className="m-0 text-body text-primary">{line}</p>
            ))}
            {preview.data.keepOwnPeople.length > 0 && (
              <p className="m-0 text-hint text-tertiary">
                {/* Names come only for the people the reader may see, so the list can be shorter than the count. */}
                {preview.data.keepOwn > preview.data.keepOwnPeople.length
                  ? t("binding.dialog.keepingOwnMore", {
                      names: keepOwnNames(preview.data.keepOwnPeople),
                      count: preview.data.keepOwn - preview.data.keepOwnPeople.length,
                    })
                  : t("binding.dialog.keepingOwn", { names: keepOwnNames(preview.data.keepOwnPeople) })}
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          {preview.data === undefined ? (
            <>
              <DialogCancel onClick={onRequestCloseAction} disabled={busy}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="button" onClick={onReview} disabled={busy || !calendarList.data}>
                {preview.isPending ? t("binding.dialog.reviewing") : t("binding.dialog.review")}
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="secondary" onClick={resetPreview} disabled={busy}>
                {tCommon("actions.back")}
              </Button>
              <Button type="button" onClick={onApply} disabled={busy}>
                {apply.isPending ? t("binding.dialog.applying") : tCommon("actions.apply")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

function Choice({ value, label, selected, muted = false }: {
  value: string;
  label: string;
  selected: boolean;
  muted?: boolean;
}) {
  return (
    <label
      className={`flex w-full cursor-pointer items-center gap-3 rounded-control border p-3 text-left text-body transition-colors ${
        selected ? "border-accent-ring bg-accent-subtle" : "border-divider hover:bg-subtle"
      }`}
    >
      <RadioGroupItem value={value} aria-label={label} />
      <span className={muted ? "text-tertiary" : "text-primary"}>{label}</span>
    </label>
  );
}
