import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

/** Must-read pages: what waits for the reader, and what they agreed to. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiHubService.agreements()));
