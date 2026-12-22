import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { jobRolesRoutes } from "@/api/modules/jobRoles";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return jobRolesRoutes.getRole(id);
});
