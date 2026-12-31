import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

/** Who the choice reaches — a read; a POST because the filters travel in the body. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const { audience } = await req.json();
  return Response.json(await hrisApiDocumentSendingsService.audience(audience));
});
