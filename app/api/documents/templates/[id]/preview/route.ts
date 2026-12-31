import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";

type RouteContext = { params: Promise<{ id: string }> };

const pdf = (backend: Response) =>
  new Response(backend.body, {
    status: backend.status,
    // A person's own values: no cache may keep them.
    headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store" },
  });

/** The draft, or one version, printed for a person. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const q = new URL(req.url).searchParams;
  return pdf(await hrisApiDocumentTemplatesService.preview((await context.params).id, q.get("userId"), q.get("version")));
});

/** The published version with the values typed so far, which a URL must not carry. */
export const POST = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { userId, values } = (await req.json()) as { userId: string; values?: Record<string, string | string[]> };
  return pdf(await hrisApiDocumentTemplatesService.previewForPerson((await context.params).id, userId, values ?? {}));
});
