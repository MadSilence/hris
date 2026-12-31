import { hrisNotificationsService } from "@/api/modules/notifications/services";
import { PageGate } from "@/components/auth/PageGate";
import { CalendarPage } from "@/components/modules/publicHolidays/CalendarPage";
import { holidayChangeOf, type HolidayChange } from "@/components/modules/publicHolidays/CalendarPage/holidayChange";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ change?: string }> };

export default async function PublicHolidayCalendarPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { change: notificationId } = await searchParams;
  let change: HolidayChange | null = null;
  if (notificationId) {
    try {
      change = holidayChangeOf(await hrisNotificationsService.one(notificationId), id);
    } catch {
      // The update is gone or somebody else's: the calendar opens without its marks.
      change = null;
    }
  }
  return (
    <PageGate resource="ORG.PUBLIC_HOLIDAY_CALENDAR" action="EDIT">
      <CalendarPage key={id} calendarId={id} change={change} />
    </PageGate>
  );
}
