import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyDaysOffRoutes } from "@/api/modules/publicHolidays/companyDaysOff";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) =>
  companyDaysOffRoutes.deleteImpact(req, (await context.params).id),
);
