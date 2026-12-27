"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { CalendarRemove01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ErrorState } from "@/components/feedback/ErrorState";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";
import { formatMinutes, WEEKDAY_FIELDS, type WorkSchedule, type WorkScheduleWriteRequest } from "@/models/attendance";
import { useAddWorkSchedule, useChangeWorkSchedule, usePayPeriod, useWorkSchedules } from "@/components/modules/attendance/hooks";
import { AddWorkScheduleModal } from "./AddWorkScheduleModal";
import { CancelScheduleModal } from "./CancelScheduleModal";

type Props = {
  userId: string;
  /** Server-answered: may the caller add a schedule for this person, and change or cancel one that has not started. */
  canEdit: boolean;
};

/** The schedule in force on a date: the latest one not after it. Rows arrive newest first. */
export const scheduleInForce = (schedules: WorkSchedule[], today?: string): WorkSchedule | null => {
  if (!today) return null;
  return schedules.find((schedule) => schedule.effectiveFrom <= today) ?? null;
};

/** Days are rounded to the minute before they are summed: five days of 7:20 are 36:40. */
export const weeklyMinutes = (schedule: WorkSchedule) =>
  WEEKDAY_FIELDS.reduce((sum, field) => sum + Math.round(Number(schedule[field.key] ?? 0) * 60), 0);

/**
 * A person's working week over time: history that is only read, and what has not started yet, which is changed and
 * canceled. No schedule means the company week.
 */
export const WorkSchedulePanel: React.FC<Props> = ({ userId, canEdit }) => {
  const formatDisplayDate = useDateFormatter();
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const { data: schedules, isLoading, error, refetch } = useWorkSchedules(userId);
  const company = usePayPeriod(null);
  const addSchedule = useAddWorkSchedule();
  const changeSchedule = useChangeWorkSchedule();
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<WorkSchedule | null>(null);
  const [canceling, setCanceling] = useState<WorkSchedule | null>(null);

  const submit = async (body: WorkScheduleWriteRequest): Promise<string | null> => {
    try {
      if (changing) await changeSchedule.mutateAsync({ userId, scheduleId: changing.id, body });
      else await addSchedule.mutateAsync({ userId, body });
      showSuccess(t(changing ? "schedule.changed" : "schedule.added"));
      return null;
    } catch (caught) {
      return messageForError(caught);
    }
  };

  const current = (schedules ?? []).find((schedule) => !schedule.upcoming) ?? null;
  const showMenus = canEdit && (schedules ?? []).some((schedule) => schedule.upcoming);

  return (
    <section className="space-y-3" aria-labelledby="work-schedule-heading">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="work-schedule-heading" className="text-section-title">{t("schedule.title")}</h2>
          <p className="text-body text-tertiary">{t("schedule.description")}</p>
        </div>
        {canEdit && (
          <Button glyph="add" type="button" onClick={() => setAdding(true)} >
            {t("schedule.add")}
          </Button>
        )}
      </div>

      {error ? (
        <ErrorState error={error} compact onRetry={() => void refetch()}/>
      ) : !isLoading && (schedules ?? []).length === 0 ? (
        <EmptyState
          compact
          scene="attendance-s"
          title={t("schedule.emptyTitle")}
          description={t("schedule.emptyDescription")}
          onCreate={canEdit ? () => setAdding(true) : undefined}
          createLabel={canEdit ? t("schedule.add") : undefined}
        />
      ) : (
        <div className="rounded-control border border-divider bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("schedule.effectiveFrom")}</TableHead>
                {WEEKDAY_FIELDS.map((field) => <TableHead key={field.key}>{tCommon(field.labelKey)}</TableHead>)}
                <TableHead>{t("schedule.weeklyHours")}</TableHead>
                {showMenus && <TableHead className="w-10" aria-label={tCommon("actions.moreActions")}/>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 2 }, (_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton className="h-4 w-24"/></TableCell>
                    {WEEKDAY_FIELDS.map((field) => <TableCell key={field.key}><Skeleton className="h-4 w-6"/></TableCell>)}
                    <TableCell><Skeleton className="h-4 w-10"/></TableCell>
                  </TableRow>
                ))
                : (schedules ?? []).map((schedule) => (
                  <TableRow key={schedule.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDisplayDate(schedule.effectiveFrom, { style: "medium" })}
                      {current?.id === schedule.id && <StatusBadge status="active" label={t("schedule.inForce")} className="ml-2"/>}
                    </TableCell>
                    {WEEKDAY_FIELDS.map((field) => (
                      <TableCell key={field.key} className="tabular-nums">{formatMinutes(Number(schedule[field.key]) * 60)}</TableCell>
                    ))}
                    <TableCell className="tabular-nums">{formatMinutes(weeklyMinutes(schedule))}</TableCell>
                    {showMenus && (
                      <TableCell>
                        {schedule.upcoming && (
                          <RowActionsMenu label={t("schedule.actions", { date: formatDisplayDate(schedule.effectiveFrom, { style: "medium" }) })}>
                            <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary"/>} onClick={() => setChanging(schedule)}>
                              {t("schedule.change")}
                            </RowAction>
                            <RowActionDestructive icon={<Icon icon={CalendarRemove01Icon} size="sm"/>} onClick={() => setCanceling(schedule)}>
                              {t("schedule.cancel")}
                            </RowActionDestructive>
                          </RowActionsMenu>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      )}

      {canEdit && (
        <AddWorkScheduleModal
          isOpen={adding || changing !== null}
          current={current}
          editing={changing}
          company={company.data ?? null}
          onCloseAction={() => {
            setAdding(false);
            setChanging(null);
          }}
          onSubmitAction={submit}
        />
      )}
      {canEdit && (
        <CancelScheduleModal userId={userId} schedule={canceling} onClose={() => setCanceling(null)}/>
      )}
    </section>
  );
};
