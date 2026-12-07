import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

/** The roles the hub's settings and its audience picker offer — behind the hub's right, not the Roles one. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiHubService.audienceRoles()));
