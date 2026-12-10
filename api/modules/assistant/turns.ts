import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

/** A message as Java keeps it: the content blocks verbatim, as the model's API reads them. */
export type StoredMessage = { role: "user" | "assistant" | "system"; content: unknown };

export type TurnContext = {
  personId: string;
  personName: string;
  companyName: string;
  today: string;
  companyZone: string;
  personZone: string | null;
  sensitiveData: boolean;
};

export type TurnStart = {
  turnId: string;
  conversationId: string;
  newConversation: boolean;
  provider: "stub" | "anthropic";
  models: { chat: string; draft: string; small: string };
  limits: { maxTokens: number; toolResultChars: number; callsPerTurn: number };
  context: TurnContext;
  history: StoredMessage[];
};

/** Named as Java's record names them: Java refuses an unknown field. */
export type ModelUsage = { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number };

export type TurnOutcome = "DONE" | "STOPPED" | "FAILED";

/**
 * A question's life on the Java side: every limit and the budget are Java's, and each model call is reserved before
 * it is made and settled from its usage after. Called as the person, under their token.
 */
export const assistantTurns = {
  open: (body: { conversationId: string | null; question: string; append: StoredMessage[] }) =>
    hrisApiClient.post<TurnStart>("/assistant/turns", body),

  reserve: (turnId: string, body: { model: string; inputTokens: number; outputTokens: number; append: StoredMessage[] }) =>
    hrisApiClient.post<{ reservedMicros: number }>(`/assistant/turns/${turnId}/reserve`, body),

  settle: (turnId: string, body: { model: string; usage: ModelUsage; answer: StoredMessage | null }) =>
    hrisApiClient.post<{ turnSpentMicros: number; conversationTokens: number }>(
      `/assistant/turns/${turnId}/settle`,
      body,
    ),

  finish: (turnId: string, body: { outcome: TurnOutcome; title: string | null; append: StoredMessage[] }) =>
    hrisApiClient.post<void>(`/assistant/turns/${turnId}/finish`, body),

  status: () => hrisApiClient.get<{ available: boolean; reason: string | null }>("/assistant/status"),
};
