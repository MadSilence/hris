import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { periodOf } from "@/api/modules/salary/routeParams";

/** Totals by currency (PP15) for `?period=` — the last finished period when absent. */
export const GET = apiRequestWrapper(async (req: Request) =>
  NextResponse.json(await hrisApiSalaryService.totals(periodOf(new URL(req.url).searchParams))));
