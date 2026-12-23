import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { publicHolidaysRoutes } from "@/api/modules/publicHolidays/holidays/routes";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) =>
  publicHolidaysRoutes.list(req, (await context.params).id),
);
