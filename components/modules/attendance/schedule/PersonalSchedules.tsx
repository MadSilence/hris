"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { UserPickerField, type PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { useAddWorkSchedule, useChangeWorkSchedule, usePayPeriod } from "@/components/modules/attendance/hooks";
import { useShortDates } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { displayName } from "@/models/user/personName";
import type { PersonWorkSchedules, WorkSchedule } from "@/models/attendance";
import { AddWorkScheduleModal } from "./AddWorkScheduleModal";
import { CancelScheduleModal } from "./CancelScheduleModal";
import { PeopleRows } from "./PeopleRows";
import { weeklyMinutes } from "./scheduleHours";

type Target = { person: PickedUser; current: WorkSchedule | null; next: WorkSchedule | null };

const hoursOf = (schedule: WorkSchedule) => Math.round(weeklyMinutes(schedule) / 6) / 10;

/** The people who work a schedule of their own. Its window writes at once: a schedule starts from a day, not from Save. */
export const PersonalSchedules: FC<{ people: PersonWorkSchedules[]; canAdd: boolean }> = ({ people, canAdd }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const { date } = useShortDates();
  const [choosing, setChoosing] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const [canceling, setCanceling] = useState<{ userId: string; schedule: WorkSchedule } | null>(null);
  const week = usePayPeriod(null);
  const add = useAddWorkSchedule();
  const change = useChangeWorkSchedule();

  const about = ({ current, next }: PersonWorkSchedules) => {
    const first = current ?? next;
    if (!first) return null;
    const line = t("workingHours.line", { hours: hoursOf(first), date: date(first.effectiveFrom) });
    return current && next
      ? t("workingHours.then", { line, hours: hoursOf(next), date: date(next.effectiveFrom) })
      : line;
  };

  return (
    <>
      <PeopleRows
        rows={people.map((person) => ({
          person,
          about: <span className="shrink-0 text-body text-secondary max-sm:shrink max-sm:truncate">{about(person)}</span>,
          open: person.canEdit
            ? {
                label: t("workingHours.open", { name: displayName(person) }),
                onClick: () => setTarget({ person, current: person.current, next: person.next }),
              }
            : undefined,
          // A schedule that has started is history the leave was counted by: only a later one replaces it.
          remove:
            person.canEdit && person.next
              ? { label: t("schedule.cancel"), onClick: () => setCanceling({ userId: person.id, schedule: person.next! }) }
              : undefined,
        }))}
        empty={t("workingHours.noPersonal")}
        add={canAdd ? { label: t("workingHours.add"), onClick: () => setChoosing(true) } : undefined}
      />

      <Dialog open={choosing} onOpenChange={setChoosing}>
        <DialogContent aria-describedby={undefined} size="sm">
          <DialogHeader>
            <DialogTitle>{t("workingHours.choose")}</DialogTitle>
          </DialogHeader>
          <UserPickerField
            value={null}
            aria-label={t("workingHours.find")}
            placeholder={t("workingHours.find")}
            onChange={(person) => {
              if (!person) return;
              const listed = people.find((one) => one.id === person.id);
              setChoosing(false);
              setTarget({ person, current: listed?.current ?? null, next: listed?.next ?? null });
            }}
          />
          <DialogFooter>
            <DialogCancel onClick={() => setChoosing(false)}>{tCommon("actions.cancel")}</DialogCancel>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {target && (
        <AddWorkScheduleModal
          isOpen
          personName={displayName(target.person)}
          current={target.current}
          editing={target.next}
          company={week.data ?? null}
          onCloseAction={() => setTarget(null)}
          onSubmitAction={async (body) => {
            try {
              if (target.next) {
                await change.mutateAsync({ userId: target.person.id, scheduleId: target.next.id, body });
              } else {
                await add.mutateAsync({ userId: target.person.id, body });
              }
            } catch (caught) {
              return messageForError(caught);
            }
            showSuccess(t(target.next ? "schedule.changed" : "schedule.added"));
            return null;
          }}
        />
      )}
      <CancelScheduleModal
        userId={canceling?.userId ?? ""}
        schedule={canceling?.schedule ?? null}
        onClose={() => setCanceling(null)}
      />
    </>
  );
};
