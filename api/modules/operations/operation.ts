import { ForbiddenError } from "@/components/clients/exceptions";

/**
 * One operation, transport-neutral: the MCP door and the assistant's panel read the same registry, and a handler
 * calls a BFF service under the caller's Bearer (`withBearer`). Nothing is hidden by role — Java's refusal is the answer.
 */

/** Where an operation may be called from. */
export type Door = "panel" | "mcp";

/** `read` changes nothing; `propose` leaves a proposal its person applies in noddo. */
export type OperationKind = "read" | "propose";

/**
 * Whether an answer can say somebody was ill. `none`: nothing in it could. `switched`: it could, and the handler asks
 * `healthScope` and leaves that out while the company has not allowed it. `unread`: it carries text or files people
 * wrote, whose subject noddo cannot tell, so only the reader's own rights hold it.
 */
export type HealthCarry = "none" | "switched" | "unread";

/** The JSON Schema subset an operation's input is written in: strict objects, no references. */
export type PropertySchema =
  | { type: "string"; description?: string; format?: "uuid" | "date"; enum?: readonly string[]; maxLength?: number }
  | { type: "integer"; description?: string; minimum?: number; maximum?: number }
  | { type: "boolean"; description?: string }
  | { type: "array"; description?: string; items: PropertySchema; maxItems?: number }
  | {
      type: "object";
      description?: string;
      properties: Record<string, PropertySchema>;
      required?: readonly string[];
      additionalProperties: false;
    };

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
  health: HealthCarry;
  inputSchema: InputSchema;
  handler: (args: A) => Promise<unknown>;
};

/** What an operation answers when something went wrong: the dictionary's sentence, never a stack. */
export type OperationError = { error: { code?: string; message: string } };

/** A call that cannot be answered as it was asked, in a sentence the model can mend it by. */
export const refused = (message: string, code = "INVALID_ARGUMENTS"): OperationError => ({ error: { code, message } });

/** A list cut for a reader that is a model: at most {@link LIST_LIMIT}, with the total beside it. */
export const LIST_LIMIT = 25;

export type CutList<T> = { items: T[]; total: number; truncated: boolean };

export const cut = <T>(items: readonly T[], total = items.length): CutList<T> => ({
  items: items.slice(0, LIST_LIMIT),
  total,
  truncated: total > LIST_LIMIT || items.length > LIST_LIMIT,
});

/**
 * The same for a list read only up to a limit: with more behind it, how many there are is not known, and no total is
 * said.
 */
export const cutPage = <T>(items: readonly T[], more: boolean): CutList<T> | { items: T[]; truncated: true } =>
  more || items.length > LIST_LIMIT ? { items: items.slice(0, LIST_LIMIT), truncated: true } : cut(items);

/**
 * A field the reader may not see is said as such, never as empty: a model that reads "no manager" says so aloud, and
 * that is a false statement about a person.
 */
export const NOT_VISIBLE = "notVisibleToYou" as const;

/** A read the reader has no right to is {@link NOT_VISIBLE}; any other failure is the call's own, never a missing right. */
export const ifAllowed = async <T>(read: () => Promise<T>): Promise<T | typeof NOT_VISIBLE> => {
  try {
    return await read();
  } catch (error) {
    if (error instanceof ForbiddenError) return NOT_VISIBLE;
    throw error;
  }
};
