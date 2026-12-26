import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisEmploymentsService } from "@/api/modules/users/modules/employments/services";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const startDate = new URL(req.url).searchParams.get("startDate") ?? "";
  return NextResponse.json(await hrisEmploymentsService.leaveBefore(id, startDate));
});
