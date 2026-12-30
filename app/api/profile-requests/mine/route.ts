import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisProfileChangesService } from "@/api/modules/profileChanges";

export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisProfileChangesService.mine()));
