import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";

/** The leavers due for erasure that the reader may erase. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisLeaverRetentionService.due()));
