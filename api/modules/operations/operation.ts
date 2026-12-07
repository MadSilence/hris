/**
 * The contract of one operation (INTEGRATION_FOUNDATION_PLAN.md 6.1; AI_HELPER_DESIGN.md § 4.2). Transport-neutral:
 * the MCP door, the assistant's panel and later the public API read the same registry. A handler calls an ordinary BFF
 * service and never knows who called it — the person is whoever's Bearer token the call runs under (`withBearer`).
 *
 * No operation is hidden by role: a refusal from Java is the answer (§ 4.3), so the registry holds no copy of the
 * permission model.
 */

/** Where an operation may be called from. */
export type Door = "panel" | "mcp";

/** `read` changes nothing; `propose` leaves a proposal its person applies in noddo (batch 7). */
export type OperationKind = "read" | "propose";

/** The JSON Schema subset an operation's input is written in: strict objects, no references. */
export type PropertySchema =
  | { type: "string"; description?: string; format?: "uuid" | "date"; enum?: readonly string[]; maxLength?: number }
  | { type: "integer"; description?: string; minimum?: number; maximum?: number }
  | { type: "boolean"; description?: string }
  | { type: "array"; description?: string; items: PropertySchema; maxItems?: number };

export type InputSchema = {
  type: "object";
  properties: Record<string, PropertySchema>;
  required?: readonly string[];
  additionalProperties: false;
};

export type Operation<A = Record<string, unknown>> = {
  name: string;
  description: string;
  kind: OperationKind;
  doors: readonly Door[];
  inputSchema: InputSchema;
  handler: (args: A) => Promise<unknown>;
};

/** What an operation answers when something went wrong: the dictionary's sentence, never a stack. */
export type OperationError = { error: { code?: string; message: string } };

/** A list cut for a reader that is a model: at most {@link LIST_LIMIT}, with the total beside it. */
export const LIST_LIMIT = 25;

export type CutList<T> = { items: T[]; total: number; truncated: boolean };

export const cut = <T>(items: readonly T[], total = items.length): CutList<T> => ({
  items: items.slice(0, LIST_LIMIT),
  total,
  truncated: total > LIST_LIMIT || items.length > LIST_LIMIT,
});

/**
 * A field the reader may not see is said as such, never as empty: a model that reads "no manager" says so aloud, and
 * that is a false statement about a person (6.2).
 */
export const NOT_VISIBLE = "notVisibleToYou" as const;
