import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { textOf } from "@/api/utils/routeParams";
import { hrisApiNotesService } from "@/api/modules/notes/services";

type RouteContext = { params: Promise<{ id: string }> };

/** A page of the Notes tab. Copied value by value; Java decides who reads which note (`NoteAccess`). */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const params = new URL(req.url).searchParams;
  return NextResponse.json(await hrisApiNotesService.list(id, { q: textOf(params.get("q")), cursor: textOf(params.get("cursor")) }));
});
