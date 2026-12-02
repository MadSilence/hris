import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { yearOf } from "@/api/modules/salary/routeParams";

type RouteContext = { params: Promise<{ id: string }> };

/** All changes (SK13), `?year=` or every year. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiSalaryService.changes(id, yearOf(new URL(req.url).searchParams)));
});
