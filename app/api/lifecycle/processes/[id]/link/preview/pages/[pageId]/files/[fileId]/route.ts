import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

type RouteContext = { params: Promise<{ id: string; pageId: string; fileId: string }> };

/** An image of a handbook page in HR's preview of the joiner's link, streamed through. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, pageId, fileId } = await context.params;
  const backend = await hrisApiLifecycleService.linkPreviewImage(id, pageId, fileId);
  return new Response(backend.body, {
    status: backend.status,
    headers: {
      "Content-Type": backend.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
    },
  });
});
