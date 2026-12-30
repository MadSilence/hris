import type { HintId } from "./catalogue";

export type HintValues = Record<string, string | number>;

/** One place asking for its hint while it is on screen. */
export type HintAsk = {
  id: HintId;
  /** The `data-hint` of what it points at. */
  mark: string;
  values?: HintValues;
  /** The report it is about. */
  report?: string;
};

/** What was done on a page that the host records: a thing used, or a report opened. */
export type HintNews = { kind: "used"; id: HintId } | { kind: "report"; report: string };

let asks: readonly HintAsk[] = [];
const askListeners = new Set<() => void>();
const newsListeners = new Set<(news: HintNews) => void>();

const publish = (next: readonly HintAsk[]) => {
  asks = next;
  askListeners.forEach((listener) => listener());
};

export const askForHint = (ask: HintAsk): (() => void) => {
  publish([...asks, ask]);
  return () => publish(asks.filter((one) => one !== ask));
};

export const currentAsks = (): readonly HintAsk[] => asks;

export const onAsksChange = (listener: () => void) => {
  askListeners.add(listener);
  return () => void askListeners.delete(listener);
};

export const onHintNews = (listener: (news: HintNews) => void) => {
  newsListeners.add(listener);
  return () => void newsListeners.delete(listener);
};

const tell = (news: HintNews) => newsListeners.forEach((listener) => listener(news));

/** The thing a hint is about was used some other way than by a click on what the hint points at. */
export const noteHintUsed = (id: HintId) => tell({ kind: "used", id });

/** The reader opened this report: a ready one's key or a saved one's id. */
export const noteReportOpened = (report: string) => tell({ kind: "report", report });

/* The second hint of a pair follows the first within the same visit, never on its own. */
let ledTo: HintId | null = null;
export const leadTo = (id: HintId | null) => {
  ledTo = id;
};
export const isLedTo = (id: HintId): boolean => ledTo === id;
