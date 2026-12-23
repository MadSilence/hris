import { NextRequest, NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisUserRolesService.getRoleStarts(id));
});
