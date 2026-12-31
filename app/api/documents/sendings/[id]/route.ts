import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return Response.json(await hrisApiDocumentSendingsService.one(id));
});
