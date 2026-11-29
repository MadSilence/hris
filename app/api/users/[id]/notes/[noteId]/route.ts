import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiNotesService } from "@/api/modules/notes/services";

type RouteContext = { params: Promise<{ id: string; noteId: string }> };

/** One note, for a link (N19–N21): a refusal is the private page, a missing note the "was deleted" banner. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, noteId } = await context.params;
  return NextResponse.json(await hrisApiNotesService.get(id, noteId));
});
