import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ id: string; recipientId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, recipientId } = await context.params;
  return NextResponse.json(await hrisApiFormsService.personAnswers(id, recipientId));
});
