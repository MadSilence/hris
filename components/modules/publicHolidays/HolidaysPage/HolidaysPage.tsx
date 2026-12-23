"use client";

import { useState, type FC } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { AddCalendarsDialog } from "@/components/modules/publicHolidays/AddCalendarsDialog";
import { CalendarsTab } from "@/components/modules/publicHolidays/CalendarsTab";
import { CreateCalendarDialog } from "@/components/modules/publicHolidays/CreateCalendarDialog";
import { useCompanyDaysOff, useHolidayCalendars, useHolidayWay } from "@/components/modules/publicHolidays/data";
import { FirstOpening } from "@/components/modules/publicHolidays/FirstOpening";
import { WhoGetsWhat } from "@/components/modules/publicHolidays/WhoGetsWhat";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsLoadError, SettingsPage, SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { reportError } from "@/lib/monitoring/reportError";

const HREF = "/settings/time/public-holidays";

/** Settings › Public holidays. */
export const HolidaysPage: FC = () => {
  const t = useTranslations("holidays.page");
  const who = useSearchParams()?.get("tab") === "who";
  const way = useHolidayWay();
  const calendars = useHolidayCalendars();
  const daysOff = useCompanyDaysOff();

  const failed = [way, calendars, daysOff].filter((query) => query.isError && !query.data);
  if (failed.length > 0) {
    return <SettingsLoadError error={failed[0].error} onRetry={() => failed.forEach((query) => void query.refetch())} />;
  }
  if (way.data && way.data.way === null) {
    return <SettingsPage title={t("title")}><FirstOpening /></SettingsPage>;
  }
  return (
    <SettingsPage
      title={t("title")}
      action={calendars.data && way.data && <Actions count={calendars.data.length} />}
      tabs={
        <SettingsTabs
          label={t("title")}
          current={who ? "who" : "calendars"}
          tabs={[
            { id: "calendars", label: t("calendars"), href: HREF, count: calendars.data?.length },
            { id: "who", label: t("who"), href: `${HREF}?tab=who` },
          ]}
        />
      }
    >
      {who
        ? <WhoGetsWhat />
        : <CalendarsTab calendars={calendars.data} way={way.data} daysOff={daysOff.data} />}
    </SettingsPage>
  );
};

const Actions: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("holidays.page");
  const [open, setOpen] = useState<"add" | "own" | "export" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <Button type="button" size="icon" variant="secondary" aria-label={t("export")} onClick={() => setOpen("export")}>
        <Icon icon={Download01Icon} size="sm" />
      </Button>
      <Button type="button" glyph="add" onClick={() => setOpen("add")}>{t("add")}</Button>
      <AddCalendarsDialog open={open === "add"} onOpenChange={(next) => !next && close()} onMakeOwn={() => setOpen("own")} />
      <CreateCalendarDialog open={open === "own"} onOpenChange={(next) => !next && close()} />
      <ExportDataModal
        isOpen={open === "export"}
        title={t("export")}
        description={t("exportDescription")}
        includedText={t("exportIncluded")}
        rowCount={count}
        rowKind="calendars"
        onCancelAction={close}
        onConfirmAction={({ format }) => {
          close();
          // The download shows its own failure.
          triggerExportDownload("/api/public-holiday/calendars/export", format).catch((error) => reportError(error, "exportHolidayCalendars"));
        }}
      />
    </>
  );
};
