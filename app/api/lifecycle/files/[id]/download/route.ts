import { streamBinary } from "@/api/utils/exportResponse";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

type RouteContext = { params: Promise<{ id: string }> };

/** A task's material file, streamed through: the only transport that can carry one. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const backend = await hrisApiLifecycleService.downloadFile(id);
  return streamBinary(backend);
});
