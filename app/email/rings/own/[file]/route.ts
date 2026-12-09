import { parseRingFile, ringRowPng } from "@/lib/theme/emailRings";

type Context = { params: Promise<{ file: string }> };

/**
 * A company email's ring row in its own colour, for mail apps: bare, no session. The colour is the address, so the
 * picture never changes and is cached for good.
 */
export async function GET(_request: Request, { params }: Context) {
  const row = parseRingFile((await params).file);
  if (!row) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(ringRowPng(row)), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
