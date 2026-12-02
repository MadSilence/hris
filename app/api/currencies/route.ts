import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiCurrenciesService } from "@/api/modules/currencies/services";

/** The currencies money may be written in (SALARY_DESIGN.md § 3.6) — for the currency menus of client components. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiCurrenciesService.list()));
