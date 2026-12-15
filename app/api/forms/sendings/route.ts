import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

/** Sent: every sending, newest first. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiFormsService.sendings()));
