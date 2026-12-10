import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { reportsRoutes } from "@/api/modules/reports/routes";

export const GET = apiRequestWrapper(async () => reportsRoutes.overview());
