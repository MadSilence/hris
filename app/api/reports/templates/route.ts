import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { reportsRoutes } from "@/api/modules/reports/routes";

/** The ready reports, made concrete for this company. */
export const GET = apiRequestWrapper(async () => reportsRoutes.templates());
