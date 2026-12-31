import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

type RouteContext = { params: Promise<{ id: string; recipientId: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id, recipientId } = await context.params;
  return Response.json(await hrisApiDocumentSendingsService.fields(id, recipientId));
});
