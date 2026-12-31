import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyExportRoutes } from "@/api/modules/companyExport/routes";

export const POST = apiRequestWrapper(async (req: Request) => companyExportRoutes.people(req));
