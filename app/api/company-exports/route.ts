import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyExportRoutes } from "@/api/modules/companyExport/routes";

export const GET = apiRequestWrapper(async () => companyExportRoutes.list());
