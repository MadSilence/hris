import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { pageQueryOf } from "@/api/modules/salary/routeParams";

/** The Salary page's Salaries tab: `?q=&filters=&currency=` (`basis` and `group` are the screen's). */
export const GET = apiRequestWrapper(async (req: Request) =>
  NextResponse.json(await hrisApiSalaryService.salariesReport(pageQueryOf(new URL(req.url).searchParams))));
