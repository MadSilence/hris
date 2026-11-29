import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiNotesService } from "@/api/modules/notes/services";

type RouteContext = { params: Promise<{ id: string }> };

/** People for "@" (only those who may read the notes) and for "For" (everybody, marked). */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const params = new URL(req.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  return NextResponse.json(
    await hrisApiNotesService.people(id, { q: q || null, withAccessOnly: params.get("withAccessOnly") === "true" }),
  );
});
