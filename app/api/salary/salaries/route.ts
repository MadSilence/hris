import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { pageQueryOf } from "@/api/modules/salary/routeParams";
import type { SalaryPageQuery } from "@/models/salary";

/** The Salary page's Salaries tab: `?q=&filters=&currency=` (`basis` and `group` are the screen's). */
export const GET = apiRequestWrapper(async (req: Request) =>
  NextResponse.json(await hrisApiSalaryService.salariesReport(pageQueryOf(new URL(req.url).searchParams))));

/** The same question as a JSON body, for filters too long for a URL. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const body = (await req.json().catch(() => ({}))) as SalaryPageQuery;
  return NextResponse.json(await hrisApiSalaryService.salariesReport(body));
});
