"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { PublicHolidayCalendarAssignedUsersTab } from "../PublicHolidayCalendarAssignedUsersTab/PublicHolidayCalendarAssignedUsersTab";
import { PublicHolidayCalendarHeader } from "./PublicHolidayCalendarHeader";
import { PublicHolidayYearEditor } from "./PublicHolidayYearEditor";
import { PublicHolidayYearView } from "./PublicHolidayYearView";

type Props = {
  calendar: PublicHolidayCalendar;
  /** Days of the selected year only. */
  holidays: PublicHoliday[];
  year: number;
  onYearChange: (year: number) => void;
  isHolidaysLoading: boolean;
};

export const PublicHolidayCalendarDetailsComponent: FC<Props> = ({
  calendar,
  holidays,
  year,
  onYearChange,
  isHolidaysLoading,
}) => {
  const t = useTranslations("timeOff");
  const isArchived = calendar.status === PublicHolidayCalendarStatus.Archived;
  const [isEditing, setIsEditing] = useState(false);
  const [holidaySearch, setHolidaySearch] = useState("");

  return (
    <div className="flex h-(--page-fill-height) flex-col gap-5 overflow-hidden">
      <PublicHolidayCalendarHeader calendar={calendar} />

      <Tabs defaultValue="holidays" className="flex min-h-0 flex-1 flex-col gap-4">
        <TabsList className="flex-none">
          <TabsTrigger value="holidays" className="flex items-center gap-2">
            <Icon icon={Calendar03Icon} size="sm" />
            {t("publicHolidays.details.tabHolidays")}
          </TabsTrigger>
          <TabsTrigger value="assigned" className="flex items-center gap-2">
            <Icon icon={UserGroupIcon} size="sm" />
            {t("publicHolidays.details.tabAssigned")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="holidays" className="min-h-0 flex-1">
          {isEditing ? (
            <PublicHolidayYearEditor
              calendar={calendar}
              holidays={holidays}
              year={year}
              onYearChange={onYearChange}
              onClose={() => setIsEditing(false)}
            />
          ) : (
            <PublicHolidayYearView
              calendar={calendar}
              holidays={holidays}
              year={year}
              onYearChange={onYearChange}
              isHolidaysLoading={isHolidaysLoading}
              isArchived={isArchived}
              search={holidaySearch}
              onSearchChange={setHolidaySearch}
              onEdit={() => setIsEditing(true)}
            />
          )}
        </TabsContent>

        <TabsContent value="assigned" className="min-h-0 flex-1">
          <PublicHolidayCalendarAssignedUsersTab
            calendarId={calendar.id}
            calendarName={calendar.name}
            isArchived={isArchived}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
