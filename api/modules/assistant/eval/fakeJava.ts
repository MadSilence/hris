import { errorCodes } from "@/lib/errors/codes";
import { ConflictError } from "@/components/clients/exceptions";
import type { ModelUsage, StoredMessage, TurnContext, TurnOutcome, TurnStart } from "../turns";

/**
 * Java's side of a turn, in memory: enough of the ledger for the loop to be run without a backend — the history is
 * kept, every call is reserved and settled once, and the turn ends once.
 */
export class FakeJava {
  readonly stored: StoredMessage[] = [];
  readonly calls: { model: string; usage: ModelUsage | null }[] = [];
  reservations = 0;
  settlements = 0;
  finished: { outcome: TurnOutcome; title: string | null } | null = null;
  /** A code the next `open` refuses with, as Java would. */
  refuseOpen: string | null = null;
  /** After this many reservations, the next one is refused as the turn's cap. */
  capAfter = Number.POSITIVE_INFINITY;

  constructor(
    private readonly provider: "stub" | "anthropic" = "stub",
    private readonly models: TurnStart["models"] = { chat: "claude-sonnet-5-5", draft: "claude-opus-5-6", small: "claude-haiku-5-5" },
    /** Who asks, and on which day, when it is not Ann Lee on 10 Dec. */
    private readonly asking: Partial<TurnContext> = {},
  ) {}

  start(append: StoredMessage[]): TurnStart {
    if (this.refuseOpen) throw new ConflictError("refused", { status: 409, code: this.refuseOpen });
    this.stored.push(...append);
    return {
      turnId: "00000000-0000-4000-8000-000000000001",
      conversationId: "00000000-0000-4000-8000-000000000002",
      newConversation: true,
      provider: this.provider,
      models: this.models,
      limits: { maxTokens: 4000, toolResultChars: 8000, callsPerTurn: 7 },
      context: {
        personId: "11111111-1111-4111-8111-111111111111",
        personName: "Ann Lee",
        companyName: "Acme",
        today: "2026-12-10",
        companyZone: "Europe/Berlin",
        personZone: null,
        sensitiveData: false,
        ...this.asking,
      },
      history: [...append],
    };
  }

  reserve(model: string, append: StoredMessage[]) {
    if (this.reservations >= this.capAfter) {
      return Promise.reject(new ConflictError("The answer reached its limit", { status: 409, code: errorCodes.assistant.TURN_SPENT }));
    }
    this.reservations++;
    this.stored.push(...append);
    this.calls.push({ model, usage: null });
    return Promise.resolve({ reservedMicros: 1 });
  }

  settle(usage: ModelUsage, answer: StoredMessage | null) {
    // Java's usage record refuses any other field, so the fake does too.
    const fields = Object.keys(usage).sort().join(",");
    if (fields !== "cacheReadTokens,cacheWriteTokens,inputTokens,outputTokens") throw new Error(`Malformed usage: ${fields}`);
    this.settlements++;
    const last = this.calls[this.calls.length - 1];
    if (last) last.usage = usage;
    if (answer) this.stored.push(answer);
    return Promise.resolve({ turnSpentMicros: 1, conversationTokens: 1 });
  }

  finish(outcome: TurnOutcome, title: string | null, append: StoredMessage[]) {
    if (this.finished) throw new Error("finished twice");
    this.stored.push(...append);
    this.finished = { outcome, title };
    return Promise.resolve();
  }
}
