import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { demoService } from "@/api/modules/demo/demoService";

/** The trial for Settings › Subscription and the banner's ask; null outside a trial. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await demoService.trial()));
