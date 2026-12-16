import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

type RouteContext = { params: Promise<{ pageId: string; fileId: string }> };

/**
 * An image of a handbook page the joiner's link opens. Bare, like the page's other passthroughs: nobody is signed in,
 * the token in the body is the credential and Java checks that one of the token's own tasks names the page. POST so the
 * token stays out of the address and the logs.
 */
export async function POST(req: Request, context: RouteContext) {
  const { pageId, fileId } = await context.params;
  let token = "";
  try {
    token = String(((await req.json()) as { token?: unknown }).token ?? "");
  } catch {
    return new Response(null, { status: 400 });
  }
  try {
    const backend = await hrisApiLifecycleService.preboardingHandbookImage(token, pageId, fileId);
    return new Response(backend.body, {
      status: backend.status,
      headers: {
        "Content-Type": backend.headers.get("content-type") ?? "application/octet-stream",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    // One answer for every refusal: the image is not this link's to hand out.
    return new Response(null, { status: 404 });
  }
}
