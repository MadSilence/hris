import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The blocks that differ between two versions; 0 is the draft. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const q = new URL(req.url).searchParams;
  return Response.json(await hrisApiDocumentTemplatesService.changes((await context.params).id, q.get("from") ?? "0", q.get("to") ?? "0"));
});
