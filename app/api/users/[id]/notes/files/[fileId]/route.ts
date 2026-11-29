import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiNotesService } from "@/api/modules/notes/services";

type RouteContext = { params: Promise<{ id: string; fileId: string }> };

/**
 * A note's file, streamed through with the session: never a public URL. Java checks the note's own access, shows a
 * picture in place and sends anything else as a download.
 */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, fileId } = await context.params;
  const backend = await hrisApiNotesService.file(id, fileId);
  return new Response(backend.body, {
    status: backend.status,
    headers: {
      "Content-Type": backend.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": backend.headers.get("content-disposition") ?? "attachment",
      "X-Content-Type-Options": "nosniff",
      // Per person: the answer depends on who asks, so no shared cache may keep it.
      "Cache-Control": "private, max-age=300",
    },
  });
});
