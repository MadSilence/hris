import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { companyExportRoutes } from "@/api/modules/companyExport/routes";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return companyExportRoutes.file(id);
});
