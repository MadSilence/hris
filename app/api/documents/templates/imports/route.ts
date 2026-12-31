import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { forwardUpload } from "@/api/utils/forwardUpload";

/** The documents being read into templates, and those that could not be. */
export const GET = apiRequestWrapper(async () => Response.json(await hrisApiDocumentTemplatesService.imports()));

/** One `.docx`; the answer comes before it is read. */
export const POST = withErrorMiddleware((req) => forwardUpload(req, "/documents/templates/imports"));
