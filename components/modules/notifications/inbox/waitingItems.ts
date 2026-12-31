import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import type { WaitingOnMe, WaitingRequestRow } from "@/models/notifications";

/** One row of the panel: the deck's card with what the row alone says. */
export type WaitingItem = {
  card: DeckCard;
  request: WaitingRequestRow | null;
  /** The flow that asks for an approval. */
  flow: string | null;
  /** Made by the reader's own test run of a flow. */
  test: boolean;
};

/** How a row was answered here. `gone`: somebody answered it before the reader did, and `text` says how. */
export type RowAnswer = { how: "sending" | "approved" | "done" | "declined" | "gone"; text?: string };

/** An answered row, kept as it stood with the place it had. */
export type KeptAnswer = RowAnswer & { item: WaitingItem; at: number };

const idOf = (card: DeckCard): string | null =>
  "task" in card ? card.task.id : card.kind === "SIGN" ? card.envelope.id : null;

export const waitingItems = (deck: DeckCard[], waiting: WaitingOnMe | undefined): WaitingItem[] => {
  const tests = new Set((waiting?.testRuns ?? []).flatMap((run) => run.refIds));
  const leaving = new Set((waiting?.testRuns ?? []).filter((run) => run.leaving).flatMap((run) => run.refIds));
  return deck.filter((card) => !leaving.has(idOf(card) ?? "")).map((card) => {
    const id = idOf(card);
    return {
      card,
      request: "request" in card ? waiting?.requestRows?.find((row) => row.requestId === card.request.id) ?? null : null,
      flow: card.kind === "AUTOMATION" ? waiting?.taskFlows?.[card.task.id] ?? null : null,
      test: id !== null && tests.has(id),
    };
  });
};

/** The rows to show: what waits, with the rows answered here back in their places when the server left them out. */
export const withAnswered = (items: WaitingItem[], answers: ReadonlyMap<string, KeptAnswer>): WaitingItem[] => {
  const here = new Set(items.map((item) => item.card.key));
  const out = [...items];
  [...answers.entries()]
    .filter(([key]) => !here.has(key))
    .sort(([, a], [, b]) => a.at - b.at)
    .forEach(([, kept]) => out.splice(Math.min(kept.at, out.length), 0, kept.item));
  return out;
};

/** What waits, with the answers that can still be undone: they count until their moment passes. */
export const waitingCount = (items: WaitingItem[], answers: ReadonlyMap<string, KeptAnswer>): number => {
  const here = new Set(items.map((item) => item.card.key));
  let count = items.length;
  answers.forEach((kept, key) => {
    const counts = kept.how === "sending" || kept.how === "approved" || kept.how === "done";
    if (counts && !here.has(key)) count += 1;
    if (!counts && here.has(key)) count -= 1;
  });
  return count;
};

const TEST_PREFIX = /^\[Test\]\s*/;
/** A test's things carry their mark in the text for the places that have no tag. */
export const withoutTestMark = (text: string, test: boolean): string => (test ? text.replace(TEST_PREFIX, "") : text);
