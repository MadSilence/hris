import { streamBinary } from "@/api/utils/exportResponse";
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
  return streamBinary(backend, { privateCache: true });
});
