import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSalaryService } from "@/api/modules/salary/services";

export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiSalaryService.companyOvertime()));
