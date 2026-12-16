import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The joiner's link page as the joiner sees it, read-only, in HR's own session — never through the joiner's token. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return NextResponse.json(await hrisApiLifecycleService.linkPreview(id));
});
