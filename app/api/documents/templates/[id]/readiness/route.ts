import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

type RouteContext = { params: Promise<{ id: string }> };

/** What the published version needs for one person before a document is made. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) =>
  Response.json(
    await hrisApiDocumentTemplatesService.readiness((await context.params).id, new URL(req.url).searchParams.get("userId") ?? ""),
  ),
);
