import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The Employment card's head and the planned employment. Java decides who reads what; this only translates. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisEmploymentsService.current(id));
});
