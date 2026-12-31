import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

type RouteContext = { params: Promise<{ id: string }> };

/** A version's text as a Word file, the draft's without `version`. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const backend = await hrisApiDocumentTemplatesService.export((await context.params).id, new URL(req.url).searchParams.get("version"));
  return new Response(backend.body, {
    status: backend.status,
    headers: {
      "Content-Type": backend.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": backend.headers.get("content-disposition") ?? "attachment",
    },
  });
});
