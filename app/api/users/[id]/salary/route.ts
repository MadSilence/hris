import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The Salary tab. Java decides the view — the whole record, the person's own short one, or a refusal. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiSalaryService.overview(id));
});
