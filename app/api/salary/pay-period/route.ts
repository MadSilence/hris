import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { payPeriodQueryOf } from "@/api/modules/salary/routeParams";

/** The Salary page's Pay period tab: `?period=&q=&filters=&currency=` (`group` is the screen's). */
export const GET = apiRequestWrapper(async (req: Request) =>
  NextResponse.json(await hrisApiSalaryService.payPeriodReport(payPeriodQueryOf(new URL(req.url).searchParams))));
