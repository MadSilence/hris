import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

/** The profile fields a Profile field question may fill in. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiFormsService.profileFields()));
