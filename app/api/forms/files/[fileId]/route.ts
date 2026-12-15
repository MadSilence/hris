import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ fileId: string }> };

/**
 * A form's header picture, or a file somebody answered with, streamed through with the session: never a public URL.
 * Java decides who may have it; `sending` names the sending a reader of answers opens it from.
 */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { fileId } = await context.params;
  const sending = new URL(req.url).searchParams.get("sending");
  const backend = await hrisApiFormsService.file(fileId, sending && /^[0-9a-f-]{36}$/i.test(sending) ? sending : null);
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
