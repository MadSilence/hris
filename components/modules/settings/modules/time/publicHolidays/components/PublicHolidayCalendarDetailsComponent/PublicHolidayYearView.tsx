"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, CalendarAdd01Icon, LockKeyIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { Skeleton } from "@/components/desact/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SearchBox } from "@/components/ui/SearchBox";
import { PublicHolidayCalendarSourceType } from "@/api/modules/publicHolidays/calendars/dto";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHoliday, PublicHolidayOverride } from "@/models/publicHolidays/holiday";
import { dateToISO, useDateFormatter } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { PublicHolidayYearSelect } from "../PublicHolidayYearSelect";
import { holidaySpanDays } from "../PublicHolidayDaysEditor/holidaySpan";
import {
  PublicHolidayEditedMarker,
  PublicHolidayOverrideRowActions,
  RemovedProviderDays,
} from "../PublicHolidayOverrides";
import { useFillPublicHolidayYear } from "../../hooks/useFillPublicHolidayYear";
import { useReopenPublicHolidayYear } from "../../hooks/useReopenPublicHolidayYear";
import {
  usePublicHolidayOverrides,
  useRevertPublicHolidayOverride,
} from "../../hooks/usePublicHolidayOverrides";

type Props = {
  calendar: PublicHolidayCalendar;
  /** Days of the selected year only. */
  holidays: PublicHoliday[];
  year: number;
  onYearChange: (year: number) => void;
  isHolidaysLoading: boolean;
  isArchived: boolean;
  /** Kept by the page, so leaving the editor finds the list as it was. */
  search: string;
  onSearchChange: (search: string) => void;
  onEdit: () => void;
};

/** One year of the calendar as a table: load the year, reopen it, revert an override, or start editing. */
export const PublicHolidayYearView: FC<Props> = ({
  calendar,
  holidays,
  year,
  onYearChange,
  isHolidaysLoading,
  isArchived,
  search,
  onSearchChange,
  onEdit,
}) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const currentYear = new Date().getFullYear();
  /**
   * A year that has ended is closed to edits unless it was reopened today. The browser's year stands in for the
   * company's; around New Year the two can differ, and the backend's refusal then says what to do. A past year with
   * no days is open for its first fill; while the days load it counts as closed, so Edit does not flash.
   */
  const isYearClosed =
    year < currentYear &&
    (isHolidaysLoading || holidays.length > 0) &&
    !(calendar.reopenedYear === year && calendar.reopenedOn === dateToISO(new Date()));
  /** Edit, Load year and Revert: an archived calendar and a closed year take none of them. */
  const canChangeYear = !isArchived && !isYearClosed;

  const reopenYear = useReopenPublicHolidayYear();
  const [isReopenOpen, setIsReopenOpen] = useState(false);

  const confirmReopen = async () => {
    try {
      await reopenYear.mutateAsync({ calendarId: calendar.id, year });
      setIsReopenOpen(false);
    } catch {
      // The dialog stays open and shows the refusal itself.
    }
  };

  const [fillMessage, setFillMessage] = useState("");
  const fillYear = useFillPublicHolidayYear();

  /** The company's overrides of the provider's days; a calendar with no provider does not ask. */
  const overridesQuery = usePublicHolidayOverrides({
    calendarId: calendar.id,
    year,
    enabled: calendar.sourceType !== PublicHolidayCalendarSourceType.Manual,
  });
  const revertOverride = useRevertPublicHolidayOverride();
  const [revertMessage, setRevertMessage] = useState("");

  const { overrideByHoliday, removedProviderDays } = useMemo(() => {
    const overrides = overridesQuery.data ?? [];
    return {
      overrideByHoliday: new Map(
        overrides.filter((o) => o.holidayId).map((o) => [o.holidayId as string, o]),
      ),
      removedProviderDays: overrides.filter((o) => !o.holidayId && o.providerPresent),
    };
  }, [overridesQuery.data]);

  /** "Revert to Provider": the day becomes the provider's again, and the leave under it is re-priced. */
  const handleRevert = async (override: PublicHolidayOverride) => {
    setRevertMessage("");
    const name =
      holidays.find((h) => h.id === override.holidayId)?.name ?? override.providerName ?? t("publicHolidays.details.theDay");
    try {
      const result = await revertOverride.mutateAsync({ overrideId: override.id, calendarId: calendar.id });
      const repriced = result?.recalculatedRequests ?? 0;
      setRevertMessage(
        repriced > 0
          ? t("publicHolidays.details.revertedRepriced", { name, count: repriced })
          : t("publicHolidays.details.reverted", { name }),
      );
    } catch (error) {
      showError(error);
    }
  };

  /** A sourced calendar can pull a year; the backend refuses a year that already has days, so only an empty one is offered. */
  const canFillYear =
    calendar.sourceType !== PublicHolidayCalendarSourceType.Manual &&
    !!calendar.sourceExternalId &&
    !calendar.years.includes(year);

  const handleFillYear = async () => {
    setFillMessage("");
    try {
      const result = await fillYear.mutateAsync({ calendarId: calendar.id, year });

      setFillMessage(
        result.applied
          ? t("publicHolidays.details.loaded", { count: result.daysWritten, year: String(year) })
          : t("publicHolidays.details.alreadyHasDays", { year: String(year) }),
      );
    } catch (error) {
      showError(error);
    }
  };

  const visibleHolidays = useMemo(() => {
    const sorted = [...holidays].sort((a, b) => a.holidayDate.localeCompare(b.holidayDate));
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((h) => h.name.toLowerCase().includes(q) || h.holidayDate.includes(q));
  }, [holidays, search]);

  /** Only a sourced calendar has anywhere to get an unseen year from. */
  const canAddYears =
    calendar.sourceType !== PublicHolidayCalendarSourceType.Manual && !!calendar.sourceExternalId;

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <div className="flex-none space-y-1 pb-1 pt-2">
        <h2 className="text-section-title text-primary">
          {t.rich("publicHolidays.details.count", {
            count: holidays.length,
            muted: (chunks) => <span className="font-normal text-tertiary">{chunks}</span>,
          })}
        </h2>
        <p className="text-body text-tertiary">
          {t("publicHolidays.details.countHint")}
        </p>
      </div>

      <div className="flex flex-none items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SearchBox searchIn="holidays" value={search} onChange={onSearchChange}/>

          <PublicHolidayYearSelect
            value={year}
            onChange={(next) => {
              setFillMessage("");
              setRevertMessage("");
              onYearChange(next);
            }}
            available={canAddYears ? undefined : calendar.years}
          />

          {canChangeYear && canFillYear && (
            <Button type="button"
              variant="secondary"
              className="gap-1.5"
              disabled={fillYear.isPending}
              onClick={handleFillYear}
            >
              <Icon icon={CalendarAdd01Icon} size="sm" />
              {fillYear.isPending ? tCommon("states.loading") : t("publicHolidays.details.loadYear", { year: String(year) })}
            </Button>
          )}
        </div>

        {canChangeYear ? (
          <Button type="button" className="gap-1.5" onClick={onEdit}>
            <Icon icon={PencilEdit02Icon} size="sm" />
            {tCommon("actions.edit")}
          </Button>
        ) : !isArchived && isYearClosed ? (
          <Button type="button" variant="secondary" className="gap-1.5" onClick={() => setIsReopenOpen(true)}>
            <Icon icon={LockKeyIcon} size="sm" />
            {t("publicHolidays.details.reopen")}
          </Button>
        ) : null}
      </div>

      {isYearClosed ? (
        <p className="flex-none text-body text-tertiary">
          {t("publicHolidays.details.closedYear", { year: String(year) })}
        </p>
      ) : year < currentYear ? (
        <p className="flex-none text-body text-tertiary">
          {t("publicHolidays.details.reopenedYear", { year: String(year) })}
        </p>
      ) : null}

      {fillMessage && (
        <p className="flex-none text-body text-tertiary">{fillMessage}</p>
      )}
      {revertMessage && (
        <p className="flex-none text-body text-tertiary">{revertMessage}</p>
      )}

      {overridesQuery.isError && (
        <InlineAlert
          tone="declined"
          className="flex-none"
          action={
            <Button type="button" variant="secondary" size="sm" onClick={() => void overridesQuery.refetch()}>
              {tCommon("actions.retry")}
            </Button>
          }
        >
          {t("publicHolidays.details.overridesFailed")}
        </InlineAlert>
      )}

      {isHolidaysLoading ? (
        <div className="min-h-0 flex-1 space-y-4 pr-1 pt-4 pl-4" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={`ph-year-skel-${i}`} className="flex gap-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : visibleHolidays.length > 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {/* Same columns as the editor, so switching into Edit does not move anything. */}
          <table className="w-full min-w-[600px] caption-bottom table-fixed text-body">
            <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-card">
              <TableRow>
                <TableHead className="w-44">{t("publicHolidays.days.date")}</TableHead>
                <TableHead className="w-44">{t("publicHolidays.days.endDate")}</TableHead>
                <TableHead>{t("publicHolidays.days.name")}</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">{t("publicHolidays.days.actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleHolidays.map((holiday) => {
                const isSpan =
                  !!holiday.endDate && holiday.endDate !== holiday.holidayDate;
                const override = overrideByHoliday.get(holiday.id);

                return (
                  <TableRow key={holiday.id} className="border-divider [&_td]:py-2">
                    <TableCell className="text-tertiary">
                      {/* Medium, as the editor's date fields read a day back. */}
                      {formatDisplayDate(holiday.holidayDate, { style: "medium" })}
                      {holiday.observedDate &&
                        holiday.observedDate !== holiday.holidayDate && (
                          <span className="ml-2 text-hint text-tertiary">
                            {t("publicHolidays.details.observed", { date: formatDisplayDate(holiday.observedDate, { style: "medium" }) })}
                          </span>
                        )}
                    </TableCell>
                    <TableCell className="text-tertiary">
                      {isSpan ? (
                        <span className="flex items-baseline gap-2">
                          {formatDisplayDate(holiday.endDate, { style: "medium" })}
                          <span className="text-hint text-tertiary">
                            {t("publicHolidays.details.spanDays", { count: holidaySpanDays(holiday.holidayDate, holiday.endDate) })}
                          </span>
                        </span>
                      ) : (
                        null
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {holiday.name}
                      {holiday.dayPart === PublicHolidayDayPart.HalfDay && (
                        <span className="ml-2 rounded-tag bg-mist px-1.5 py-0.5 text-hint font-normal text-secondary">
                          {t("publicHolidays.details.halfDay")}
                        </span>
                      )}
                      {override && <PublicHolidayEditedMarker override={override} />}
                    </TableCell>
                    <TableCell className="py-1">
                      {override && canChangeYear ? (
                        <PublicHolidayOverrideRowActions
                          override={override}
                          disabled={revertOverride.isPending}
                          onRevert={handleRevert}
                        />
                      ) : null}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </table>
        </div>
      ) : search ? (
        <div className="flex min-h-40 flex-1 flex-col items-center justify-center rounded-card border border-dashed px-6 py-10 text-center">
          <Icon icon={Calendar03Icon} size="lg" className="mb-3 text-tertiary" />
          <p className="text-body font-medium text-primary">
            {t("publicHolidays.details.noMatch")}
          </p>
          <p className="mt-1 text-body text-tertiary">{t("publicHolidays.details.noMatchHint")}</p>
        </div>
      ) : !canChangeYear ? (
        <div className="flex min-h-40 flex-1 flex-col items-center justify-center rounded-card border border-dashed px-6 py-10 text-center">
          <Icon icon={Calendar03Icon} size="lg" className="mb-3 text-tertiary" />
          <p className="text-body font-medium text-primary">{t("publicHolidays.details.noneForYear", { year: String(year) })}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={onEdit}
          className="flex min-h-40 flex-1 flex-col items-center justify-center rounded-card border border-dashed border-field px-6 py-10 text-center transition-colors hover:border-strong hover:bg-subtle"
        >
          <Icon icon={Calendar03Icon} size="lg" className="mb-3 text-tertiary" />
          <p className="text-body font-medium text-primary">{t("publicHolidays.details.startEditing")}</p>
          <p className="mt-1 text-body text-tertiary">
            {canFillYear
              ? t("publicHolidays.details.addOrLoad", { year: String(year) })
              : t("publicHolidays.details.addForYear", { year: String(year) })}
          </p>
        </button>
      )}

      <RemovedProviderDays
        overrides={removedProviderDays}
        canRevert={canChangeYear}
        disabled={revertOverride.isPending}
        onRevert={handleRevert}
      />

      <ConfirmActionModal
        isOpen={isReopenOpen}
        title={t("publicHolidays.details.reopenTitle", { year: String(year) })}
        description={t("publicHolidays.details.reopenBody", { year: String(year) })}
        confirmLabel={t("publicHolidays.details.reopenConfirm")}
        isLoading={reopenYear.isPending}
        errorMessage={reopenYear.error ? messageForError(reopenYear.error) : null}
        onConfirmAction={confirmReopen}
        onCancelAction={() => {
          setIsReopenOpen(false);
          reopenYear.reset();
        }}
      />
    </div>
  );
};
