import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

/** The hub's settings. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiHubService.settings()));
