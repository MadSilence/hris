import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { delegationsRoutes } from "@/api/modules/delegations/routes";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return delegationsRoutes.ofPerson(id);
});
