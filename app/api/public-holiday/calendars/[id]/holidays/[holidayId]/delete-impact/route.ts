import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { publicHolidaysRoutes } from "@/api/modules/publicHolidays/holidays/routes";

type RouteContext = { params: Promise<{ id: string; holidayId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, holidayId } = await context.params;
  return publicHolidaysRoutes.deleteImpact(id, holidayId);
});
