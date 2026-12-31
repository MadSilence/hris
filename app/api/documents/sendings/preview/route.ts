import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

/** A template as one person would get it, streamed. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const { templateId, userId } = await req.json();
  const upstream = await hrisApiDocumentSendingsService.preview(templateId, userId);
  return new Response(upstream.body, {
    status: 200,
    headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" },
  });
});
