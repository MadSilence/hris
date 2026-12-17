import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

type RouteContext = { params: Promise<{ id: string }> };

/** How to say the person's name, streamed through with the session: never a public URL. */
export const GET = apiRequestWrapper(async (_req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const backend = await hrisApiPublicProfileService.recording(id);
  return new Response(backend.body, {
    status: backend.status,
    headers: {
      "Content-Type": backend.headers.get("content-type") ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      // A new recording replaces the old one under the same address.
      "Cache-Control": "no-store",
    },
  });
});
