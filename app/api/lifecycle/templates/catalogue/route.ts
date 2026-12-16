import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiLifecycleService.catalogue()));
