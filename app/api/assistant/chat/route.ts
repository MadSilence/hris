import { withBearer } from "@/api/clients/hrisApiClient/bearerScope";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { runTurn, type ChatEvent, type TurnInput } from "@/api/modules/assistant";

export const dynamic = "force-dynamic";

/** Five minutes: a turn that outlives its token would end mid-answer with the person signed out. */
const MIN_TOKEN_SECONDS = 300;

const inputOf = (body: unknown): TurnInput | null => {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.question !== "string" || b.question.trim().length === 0) return null;
  if (b.conversationId !== undefined && b.conversationId !== null && typeof b.conversationId !== "string") return null;
  const askedOn = typeof b.askedOn === "object" && b.askedOn !== null ? (b.askedOn as TurnInput["askedOn"]) : null;
  return { conversationId: (b.conversationId as string | null | undefined) ?? null, question: b.question.trim(), askedOn };
};

/**
 * `/api/assistant/chat` — one question, answered as a stream of JSON lines. Bare, like every streaming route: it
 * renews the session before the first byte, because no cookie can be written once the answer has started; from then
 * on the whole turn runs under that token, as the person.
 */
export async function POST(request: Request): Promise<Response> {
  const input = inputOf(await request.json().catch(() => null));
  if (!input) return Response.json({ code: "AST00012" }, { status: 400 });
  const token = await hrisApiClient.freshSessionToken(MIN_TOKEN_SECONDS);
  if (!token) return Response.json({ code: "TOKEN_INVALID" }, { status: 401 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: ChatEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The tab went away; the turn still finishes and settles.
        }
      };
      await withBearer(token, () => runTurn(input, emit, request.signal));
      try {
        controller.close();
      } catch {
        // Already closed by the browser leaving.
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
