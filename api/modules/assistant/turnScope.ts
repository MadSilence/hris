import { AsyncLocalStorage } from "node:async_hooks";
import type Anthropic from "@anthropic-ai/sdk";

/** Who asks and about what: the files they attached, and the document template they have open in the editor. */
type TurnPerson = { personId: string; files?: string[]; openTemplateId?: string | null };

/**
 * The turn a tool runs inside: a tool that calls a model itself (drafting) reserves that call on the same turn, and
 * reads the person's own words — never what the chat model composed, which could carry data read elsewhere.
 */
export type TurnScope = { turnId: string; client: Anthropic; draftModel: string; maxTokens: number; question: string; today?: string } & TurnPerson;

const scope = new AsyncLocalStorage<TurnScope>();

export const withTurn = <T>(turn: TurnScope, run: () => Promise<T>): Promise<T> => scope.run(turn, run);

export const currentTurn = (): TurnScope | undefined => scope.getStore();
