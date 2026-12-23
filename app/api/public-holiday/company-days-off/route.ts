import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyDaysOffRoutes } from "@/api/modules/publicHolidays/companyDaysOff";

export const GET = apiRequestWrapper(async (req: Request) => companyDaysOffRoutes.year(req));
