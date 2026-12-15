import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ recipientId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { recipientId } = await context.params;
  return NextResponse.json(await hrisApiFormsService.profileAnswers(recipientId));
});
