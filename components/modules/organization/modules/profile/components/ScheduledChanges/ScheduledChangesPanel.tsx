"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { CalendarLock01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import { Button } from "@/components/desact/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/desact/sheet";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { type DateFormatter, useDateFormatter } from "@/lib/date";
import {
  cancelScheduledChangeAction,
  rescheduleScheduledChangeAction,
} from "@/components/modules/organization/modules/profile/actions/scheduledChangeActions";
import { useInvalidateUserScheduledChanges } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";
import { labelOfChange, rescheduleDateLabelOf } from "./scheduledChangeText";

type Props = {
  userId: string;
  changes: ScheduledChange[];
  /** Re-reads the person after a change was cancelled or moved — the header and the fields show it. */
  onChangedAction: () => void | Promise<unknown>;
};

const medium = (iso: string | null | undefined, formatDisplayDate: DateFormatter) => formatDisplayDate(iso, { style: "medium" });

/**
 * The person's scheduled changes, with Cancel and Change Date. Not drawn when nothing is scheduled that the reader may
 * act on — an entry opening an empty panel is a control that cannot work.
 */
export const ScheduledChangesPanel: React.FC<Props> = ({ userId, changes, onChangedAction }) => {
  const formatDisplayDate = useDateFormatter();
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState<ScheduledChange | null>(null);
  const [moving, setMoving] = useState<ScheduledChange | null>(null);
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const invalidate = useInvalidateUserScheduledChanges();

  if (changes.length === 0) return null;

  const close = () => {
    setCancelling(null);
    setMoving(null);
    setError(null);
  };

  // The dialog stays open while the action runs and while it fails, and says why (ConfirmActionModal).
  const run = async (pending: Promise<ActionResult<void>>) => {
    setBusy(true);
    setError(null);
    try {
      const res = await pending;
      if (res.status === ActionStatus.SUCCESS) {
        close();
        await invalidate(userId);
        await onChangedAction();
      } else {
        setError(res.errorMessage ?? null);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1.5 px-2 text-tertiary hover:text-primary"
        onClick={() => setOpen(true)}
      >
        <Icon icon={CalendarLock01Icon} size="sm" />
        {tCommon("scheduledChanges.entry", { count: changes.length })}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{tCommon("scheduledChanges.title")}</SheetTitle>
            <SheetDescription>{tCommon("scheduledChanges.description")}</SheetDescription>
          </SheetHeader>

          <ul className="m-0 list-none divide-y divide-divider px-4" aria-label={tCommon("scheduledChanges.title")}>
            {changes.map((change) => (
              <li key={change.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="m-0 text-body font-medium text-primary">{labelOfChange(tCommon, change)}</p>
                  <p className="m-0 mt-0.5 text-body text-tertiary">
                    {change.kind === "TERMINATION" && change.rescheduleDate
                      ? tCommon("scheduledChanges.lastDayAndEffect", { lastDay: medium(change.rescheduleDate, formatDisplayDate), date: medium(change.effectiveAt, formatDisplayDate) })
                      : tCommon("scheduledChanges.takesEffect", { date: medium(change.effectiveAt, formatDisplayDate) })}
                  </p>
                  <p className="m-0 mt-0.5 text-hint text-tertiary">
                    {change.scheduledBy
                      ? tCommon("scheduledChanges.scheduledBy", { name: change.scheduledBy.name })
                      : tCommon("scheduledChanges.scheduledByProcess")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {change.canReschedule && (
                    <Button type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDate(change.rescheduleDate ?? change.effectiveAt);
                        setMoving(change);
                      }}
                    >
                      {tCommon("scheduledChanges.changeDate")}
                    </Button>
                  )}
                  {change.canCancel && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setCancelling(change)}>
                      {tCommon("actions.cancel")}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>

      <ConfirmActionModal
        isOpen={cancelling !== null}
        title={tCommon("scheduledChanges.cancelTitle")}
        description={
          cancelling
            ? tCommon("scheduledChanges.cancelDescription", { change: labelOfChange(tCommon, cancelling), date: medium(cancelling.effectiveAt, formatDisplayDate) })
            : ""
        }
        confirmLabel={tCommon("scheduledChanges.cancelConfirm")}
        isLoading={busy}
        errorMessage={error}
        onCancelAction={close}
        onConfirmAction={() =>
          cancelling ? run(cancelScheduledChangeAction({ userId, changeId: cancelling.id })) : undefined
        }
      />

      <ConfirmActionModal
        isOpen={moving !== null}
        title={tCommon("scheduledChanges.changeDate")}
        description={moving ? labelOfChange(tCommon, moving) : ""}
        confirmLabel={tCommon("actions.save")}
        isLoading={busy}
        errorMessage={error}
        onCancelAction={close}
        onConfirmAction={() =>
          moving && date
            ? run(rescheduleScheduledChangeAction({ userId, changeId: moving.id, date }))
            : undefined
        }
      >
        {moving && (
          <div className="grid gap-1.5">
            {/* Pre-filled and cannot be emptied, so no mark. */}
            <RequiredLabel htmlFor="scheduled-change-date" required>{rescheduleDateLabelOf(tCommon, moving)}</RequiredLabel>
            <DatePicker
              id="scheduled-change-date"
              value={date}
              clearable={false}
              ariaLabel={rescheduleDateLabelOf(tCommon, moving)}
              onChange={setDate}
            />
          </div>
        )}
      </ConfirmActionModal>
    </>
  );
};
