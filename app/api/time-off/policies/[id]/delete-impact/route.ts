import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";

type RouteContext = { params: Promise<{ id: string }> };

/** What deleting the leave policy takes with it — read before the dialog offers Delete. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiAssignmentsService.getDeleteImpact("/time-off/policies", id));
});
