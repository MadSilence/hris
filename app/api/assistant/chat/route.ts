import { errorCodes } from "@/lib/errors/codes";
import { withBearer } from "@/api/clients/hrisApiClient/bearerScope";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { runTurn, type ChatEvent, type TurnInput } from "@/api/modules/assistant";

export const dynamic = "force-dynamic";

/** Five minutes: a turn that outlives its token would end mid-answer with the person signed out. */
const MIN_TOKEN_SECONDS = 300;

/** What the browser may attach to one question: Java keeps a message under 256k characters. */
const MAX_FILES = 3;
const MAX_FILE_CHARS = 60_000;

const filesOf = (value: unknown): TurnInput["files"] | null => {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > MAX_FILES) return null;
  const files = value.map((f) => (typeof f === "object" && f !== null ? (f as Record<string, unknown>) : {}));
  if (files.some((f) => typeof f.name !== "string" || typeof f.text !== "string" || f.text.length > MAX_FILE_CHARS)) return null;
  return files.map((f) => ({ name: (f.name as string).slice(0, 200), text: f.text as string }));
};

const inputOf = (body: unknown): TurnInput | null => {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.question !== "string" || b.question.trim().length === 0) return null;
  if (b.conversationId !== undefined && b.conversationId !== null && typeof b.conversationId !== "string") return null;
  const askedOn = typeof b.askedOn === "object" && b.askedOn !== null ? (b.askedOn as TurnInput["askedOn"]) : null;
  const files = filesOf(b.files);
  if (!files) return null;
  return { conversationId: (b.conversationId as string | null | undefined) ?? null, question: b.question.trim(), askedOn, files };
};

/**
 * `/api/assistant/chat` — one question, answered as a stream of JSON lines. Bare, like every streaming route: it
 * renews the session before the first byte, because no cookie can be written once the answer has started; from then
 * on the whole turn runs under that token, as the person.
 */
export async function POST(request: Request): Promise<Response> {
  const input = inputOf(await request.json().catch(() => null));
  if (!input) return Response.json({ code: errorCodes.assistant.MALFORMED }, { status: 400 });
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
