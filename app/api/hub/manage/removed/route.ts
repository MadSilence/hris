import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

/** Archived pages, and the pages and posts in the trash. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiHubService.removed()));
