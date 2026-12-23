"use client";

import { useState, type FC } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Copy01Icon } from "@hugeicons/core-free-icons";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { CopyCalendarDialog } from "@/components/modules/publicHolidays/CopyCalendarDialog";
import { useHolidayCalendar } from "@/components/modules/publicHolidays/data";
import { RemoveCalendarDialog } from "@/components/modules/publicHolidays/RemoveCalendarDialog";
import {
  SettingsLoadError,
  SettingsPage,
  SettingsSheetSkeleton,
  SettingsTabs,
} from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useUrlState } from "@/components/utils/useUrlState";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { AddHolidaysDialog } from "./AddHolidaysDialog";
import { DeleteHolidayDialog } from "./DeleteHolidayDialog";
import { DetailsTab } from "./DetailsTab";
import { EditHolidayDialog } from "./EditHolidayDialog";
import { HolidaysTab } from "./HolidaysTab";
import { PeopleTab } from "./PeopleTab";
import { useDetailsDraft } from "./useDetailsDraft";

const LIST_HREF = "/settings/time/public-holidays";
const TABS = ["holidays", "people", "details"] as const;
type Tab = (typeof TABS)[number];

type Opened =
  | { kind: "add"; date?: string }
  | { kind: "edit" | "delete"; holiday: PublicHoliday }
  | { kind: "copy" | "remove" };

/** One calendar: a country's, which is only read, or one the company made. */
export const CalendarPage: FC<{ calendarId: string }> = ({ calendarId }) => {
  const t = useTranslations("holidays.calendar");
  const { data: calendar, error, refetch } = useHolidayCalendar(calendarId);
  const steps = [{ label: t("list"), href: LIST_HREF }];

  if (error instanceof NotFoundError) {
    return (
      <SettingsPage title={t("notFound")} steps={steps}>
        <EmptyState scene="calendar" title={t("notFound")} description={t("notFoundText")} />
      </SettingsPage>
    );
  }
  if (error instanceof ForbiddenError) return <AccessDenied />;
  if (error && !calendar) return <SettingsLoadError error={error} onRetry={() => void refetch()} />;
  if (!calendar) return <SettingsPage title="" steps={steps}><SettingsSheetSkeleton sections={[2, 1]} /></SettingsPage>;
  return <Loaded calendar={calendar} steps={steps} />;
};

const Loaded: FC<{ calendar: HolidayCalendar; steps: { label: string; href: string }[] }> = ({ calendar, steps }) => {
  const t = useTranslations("holidays.calendar");
  const router = useRouter();
  const { params, setParams } = useUrlState();
  const asked = params.get("tab");
  const tab: Tab = TABS.find((one) => one === asked) ?? "holidays";
  const [year, setYear] = useState(calendar.year);
  const [opened, setOpened] = useState<Opened | null>(null);
  const draft = useDetailsDraft(calendar);
  const guard = useUnsavedChangesGuard(draft.dirty);
  const href = `${LIST_HREF}/${calendar.id}`;

  const close = () => setOpened(null);
  const ended = tab === "holidays" && year < calendar.year;

  return (
    <>
      <SettingsPage
        title={calendar.name}
        steps={steps}
        mark={
          <>
            <CalendarMark calendar={calendar} size={32} />
            {/* The page draws its mark before the title; the chip belongs after it. */}
            <span className="order-last flex h-6 shrink-0 items-center rounded-pill bg-mist px-2.5 text-hint font-medium text-secondary">
              {calendar.official ? t("official") : t("custom")}
            </span>
          </>
        }
        action={
          calendar.official ? (
            <Button type="button" onClick={() => setOpened({ kind: "copy" })}>
              <Icon icon={Copy01Icon} className="size-[18px]" />
              {t("copyToEdit")}
            </Button>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button type="button" size="icon" variant="secondary" aria-label={t("duplicate")} onClick={() => setOpened({ kind: "copy" })}>
                    <Icon icon={Copy01Icon} size="sm" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("duplicate")}</TooltipContent>
              </Tooltip>
              {!ended && <Button type="button" glyph="add" onClick={() => setOpened({ kind: "add" })}>{t("addHolidays")}</Button>}
            </>
          )
        }
        tabs={
          <SettingsTabs
            label={t("tabs.label")}
            current={tab}
            tabs={TABS.map((one) => ({
              id: one,
              label: t(`tabs.${one}`),
              href: one === "holidays" ? href : `${href}?tab=${one}`,
              count: one === "people" ? (calendar.peopleCount ?? undefined) : undefined,
            }))}
          />
        }
      >
        {tab === "holidays" && (
          <HolidaysTab
            calendar={calendar}
            year={year}
            onYear={setYear}
            onAdd={(date) => setOpened({ kind: "add", date })}
            onEdit={(holiday) => setOpened({ kind: "edit", holiday })}
            onDelete={(holiday) => setOpened({ kind: "delete", holiday })}
          />
        )}
        {tab === "people" && <PeopleTab calendar={calendar} />}
        {tab === "details" && <DetailsTab calendar={calendar} draft={draft} onRemove={() => setOpened({ kind: "remove" })} />}
      </SettingsPage>

      {opened?.kind === "add" && (
        <AddHolidaysDialog
          calendarId={calendar.id}
          date={opened.date}
          year={year}
          onClose={close}
          onAdded={(added) => {
            setYear(added);
            if (tab !== "holidays") setParams({ tab: null });
          }}
        />
      )}
      {opened?.kind === "edit" && (
        <EditHolidayDialog
          holiday={opened.holiday}
          onClose={close}
          onDelete={() => setOpened({ kind: "delete", holiday: opened.holiday })}
        />
      )}
      {opened?.kind === "delete" && <DeleteHolidayDialog holiday={opened.holiday} onClose={close} />}
      <CopyCalendarDialog calendar={opened?.kind === "copy" ? calendar : null} onClose={close} />
      <RemoveCalendarDialog
        calendar={opened?.kind === "remove" ? calendar : null}
        onClose={close}
        onRemoved={() => router.push(LIST_HREF)}
      />
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={draft.save}
        changedName={calendar.name}
      />
    </>
  );
};
