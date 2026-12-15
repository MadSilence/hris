import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ id: string; questionId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, questionId } = await context.params;
  return NextResponse.json(await hrisApiFormsService.questionAnswers(id, questionId));
});
