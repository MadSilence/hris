import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { payPeriodQueryOf } from "@/api/modules/salary/routeParams";
import type { PayPeriodQuery } from "@/models/salary";

/** The Salary page's Pay period tab: `?period=&q=&filters=&currency=` (`group` is the screen's). */
export const GET = apiRequestWrapper(async (req: Request) =>
  NextResponse.json(await hrisApiSalaryService.payPeriodReport(payPeriodQueryOf(new URL(req.url).searchParams))));

/** The same question as a JSON body, for filters too long for a URL. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const body = (await req.json().catch(() => ({}))) as PayPeriodQuery;
  return NextResponse.json(await hrisApiSalaryService.payPeriodReport(body));
});
