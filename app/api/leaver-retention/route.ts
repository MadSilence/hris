import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";

/** The retention setting and how many are due. Java decides who may read it; this only translates. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisLeaverRetentionService.settings()));
