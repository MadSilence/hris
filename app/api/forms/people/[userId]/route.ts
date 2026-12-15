import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ userId: string }> };

/** A profile's Forms tab: only what its reader may read. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { userId } = await context.params;
  return NextResponse.json(await hrisApiFormsService.forPerson(userId));
});
