import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { publicHolidayCalendarsRoutes } from "@/api/modules/publicHolidays/calendars/routes";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) =>
  publicHolidayCalendarsRoutes.ofPerson((await context.params).id),
);
