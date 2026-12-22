import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService";
import { roleRoutes } from "@/api/modules/roles/routes/roleRoutes";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiRolesService.getRolePermissions(id));
});

export const PUT = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return roleRoutes.saveRolePermissions(req, id);
});
