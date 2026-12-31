import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { peopleImportRoutes } from "@/api/modules/peopleImport/routes";

type RouteContext = { params: Promise<{ batchId: string }> };

// A route rather than a server action: an action's body is capped below the size a file may have.
export const POST = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { batchId } = await context.params;
  return peopleImportRoutes.uploadToBatch(req, batchId);
});
