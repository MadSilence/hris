import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";

type RouteContext = { params: Promise<{ id: string }> };

/** What deleting the family takes with its positions — read before the dialog offers Delete. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiAssignmentsService.getDeleteImpact("/job-families", id));
});
