import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { peopleImportRoutes } from "@/api/modules/peopleImport/routes";

type RouteContext = { params: Promise<{ batchId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { batchId } = await context.params;
  return peopleImportRoutes.getBatch(batchId);
});
