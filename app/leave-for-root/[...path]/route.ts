import publicConfig from "@/config/publicConfig";
import { LEAVE_FOR_ROOT_ROUTE, rootDestination } from "@/lib/companyAddress";

type Context = { params: Promise<{ path: string[] }> };

/**
 * A root page asked for on a company's address (`/pricing`, `/signup`), sent to the root. `proxy.ts` rewrites those to
 * `/leave-for-root/<path>`; `LEAVE_FOR_ROOT_ROUTE` says why this is not a middleware redirect. The path comes from the
 * segments because `request.url` is still the URL before the rewrite. Its query travels on.
 */
export async function GET(request: Request, { params }: Context) {
  const { path } = await params;
  const { search } = new URL(request.url);
  return Response.redirect(
    rootDestination(`${LEAVE_FOR_ROOT_ROUTE}/${path.join("/")}`, search, publicConfig.web),
    307,
  );
}
