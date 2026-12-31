import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

/** The company's document templates; `?archived=true` the archived ones instead. */
export const GET = apiRequestWrapper(async (req: Request) =>
  Response.json(await hrisApiDocumentTemplatesService.list(new URL(req.url).searchParams.get("archived") === "true")),
);
