import { streamBinary } from "@/api/utils/exportResponse";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiHubService } from "@/api/modules/hub/services";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * A hub image, streamed through with the session: never a public URL, because a cover on a
 * "Vilnius only" post must not be readable by address. Java checks the owning item's visibility.
 */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const backend = await hrisApiHubService.file(id);
  return streamBinary(backend, { privateCache: true });
});
