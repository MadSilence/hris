import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

/** The sendings still open, narrowed the way the Documents lists are. */
export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  return Response.json(
    await hrisApiDocumentSendingsService.list({
      q: params.get("q") ?? undefined,
      personIds: params.getAll("personIds"),
      categoryIds: params.getAll("categoryIds"),
    }),
  );
});
