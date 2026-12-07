import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

/** The handbook as a tree, for its editors. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiHubService.pageTree()));
