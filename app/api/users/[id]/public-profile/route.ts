import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The public profile as this reader may see it; Java decides which parts. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiPublicProfileService.get(id));
});
