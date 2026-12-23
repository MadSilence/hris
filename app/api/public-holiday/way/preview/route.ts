import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { publicHolidayCalendarsRoutes } from "@/api/modules/publicHolidays/calendars/routes";

export const POST = apiRequestWrapper(async (req: Request) => publicHolidayCalendarsRoutes.previewWay(req));
