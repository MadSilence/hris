import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyDaysOffRoutes } from "@/api/modules/publicHolidays/companyDaysOff";

export const POST = apiRequestWrapper(async (req: Request) => companyDaysOffRoutes.impact(req));
