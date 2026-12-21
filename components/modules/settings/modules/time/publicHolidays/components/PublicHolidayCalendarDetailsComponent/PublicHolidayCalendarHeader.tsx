"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Download01Icon, RssIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ExportDataModal,
  ExportDataFormValues,
  triggerExportDownload,
} from "@/components/modules/settings/shared/ExportDataModal";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { showError } from "@/lib/errors/errorToast";
import { reportError } from "@/lib/monitoring/reportError";
import { SubscribeCalendarModal } from "../modals/SubscribeCalendarModal";
import { calendarStatus } from "../../utils";

type Props = {
  calendar: PublicHolidayCalendar;
};

/** The calendar's name, flag and status, with its subscription link and export. */
export const PublicHolidayCalendarHeader: FC<Props> = ({ calendar }) => {
  const t = useTranslations("timeOff");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);

  const handleExport = async ({ format: exportFormat }: ExportDataFormValues) => {
    try {
      await triggerExportDownload(
        `/api/public-holiday/calendars/${calendar.id}/export`,
        exportFormat,
      );
      setIsExportOpen(false);
    } catch (error) {
      reportError(error, "holidayCalendarExport");
      showError(error);
    }
  };

  return (
    <>
      <div className="flex flex-none flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <SettingsPageHeader
            title={calendar.name}
            backHref="/settings/time/public-holidays"
            leading={
              calendar.sourceCountryCode ? (
                <CountryFlag countryCode={calendar.sourceCountryCode} className="h-6 w-9" />
              ) : null
            }
          />
          <div className="flex items-center gap-3">
            <Button type="button"
              size="icon"
              variant="secondary"
              aria-label={t("publicHolidays.details.subscribe")}
              title={t("publicHolidays.details.subscribe")}
              onClick={() => setIsSubscribeOpen(true)}
            >
              <Icon icon={RssIcon} size="sm" />
            </Button>
            <Button type="button"
              size="icon"
              variant="secondary"
              aria-label={t("publicHolidays.details.export")}
              onClick={() => setIsExportOpen(true)}
            >
              <Icon icon={Download01Icon} size="sm" />
            </Button>
            <StatusBadge status={calendarStatus(calendar.status)}/>
          </div>
        </div>
        <p className="max-w-2xl text-body text-tertiary">
          {t("publicHolidays.details.intro")}
        </p>
      </div>

      <SubscribeCalendarModal
        isOpen={isSubscribeOpen}
        onCloseAction={() => setIsSubscribeOpen(false)}
        calendarId={calendar.id}
        calendarName={calendar.name}
      />

      <ExportDataModal
        isOpen={isExportOpen}
        title={t("publicHolidays.details.exportTitle", { name: calendar.name })}
        description={t("publicHolidays.details.exportDescription")}
        includedText={t("publicHolidays.details.exportIncluded")}
        onCancelAction={() => setIsExportOpen(false)}
        onConfirmAction={handleExport}
      />
    </>
  );
};
