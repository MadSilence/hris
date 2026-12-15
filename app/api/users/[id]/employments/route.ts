import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";

type RouteContext = { params: Promise<{ id: string }> };

/** A person's earlier employments. Java decides who may read them; this only translates. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisEmploymentsService.listByUserId(id));
});
