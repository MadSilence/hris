import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

/** Every field a text may use, with the person's values beside it. */
export const GET = apiRequestWrapper(async (req: Request) =>
  Response.json(await hrisApiDocumentTemplatesService.fields(new URL(req.url).searchParams.get("userId") ?? "")),
);
