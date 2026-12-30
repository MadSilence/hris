export type HintSide = "left" | "right" | "above" | "below";

type HintSpec = {
  /** Where the card stands beside what it points at, when there is room there. */
  side: HintSide;
  /** The card's widest; a wide one has its button beside the words, a narrow one under them. */
  size: "narrow" | "medium" | "wide" | "widest";
  /** Which of how many, for hints that lead through a thing. */
  step?: { of: number; at: number };
  /** Days since the person's first day here. */
  afterDays?: number;
  /** Only on a visit that began after this other hint was seen. */
  afterHint?: string;
  /** Only once the report it is about was opened this many times. */
  reportOpens?: number;
  /** Only while no report is pinned. */
  nothingPinned?: boolean;
  /** Only where noddo itself is: the ones any page may show wait behind the page's own. */
  last?: boolean;
};

/** Every hint, by the id it is remembered under. An id is never reused for another hint. */
export const HINTS = {
  "noddo-ai": { side: "left", size: "narrow" },
  search: { side: "right", size: "widest", afterDays: 1, last: true },
  "hub-search": { side: "right", size: "wide" },
  "edit-home": { side: "left", size: "wide", afterDays: 7 },
  "first-approval": { side: "right", size: "narrow" },
  "off-today": { side: "left", size: "wide" },
  "save-view": { side: "right", size: "widest" },
  "find-me": { side: "right", size: "wide" },
  "change-manager": { side: "right", size: "wide", afterHint: "find-me" },
  "ready-template": { side: "below", size: "medium" },
  "pin-report": { side: "right", size: "wide", reportOpens: 2, nothingPinned: true },
  "report-on-home": { side: "left", size: "wide", reportOpens: 3 },
  "expiring-documents": { side: "right", size: "wide" },
  "request-document": { side: "left", size: "wide" },
  "test-run": { side: "below", size: "medium" },
  "copy-day": { side: "below", size: "medium" },
  "ask-noddo-picked": { side: "right", size: "wide" },
  "profile-field": { side: "below", size: "widest" },
  "describe-flow": { side: "left", size: "widest", step: { at: 1, of: 2 } },
  "draft-with-ai": { side: "right", size: "narrow", step: { at: 2, of: 2 } },
  "record-name": { side: "below", size: "wide" },
  skills: { side: "below", size: "widest" },
  "own-calendar": { side: "below", size: "narrow" },
  "role-dates": { side: "right", size: "medium" },
  "compare-roles": { side: "right", size: "wide" },
  "must-read": { side: "right", size: "wide" },
  "share-calendar": { side: "left", size: "wide" },
  "public-link": { side: "right", size: "medium" },
  "log-in-as": { side: "left", size: "wide" },
} as const satisfies Record<string, HintSpec>;

export type HintId = keyof typeof HINTS;

export const hintSpec = (id: HintId): HintSpec => HINTS[id];
export const isHintId = (id: string): id is HintId => Object.hasOwn(HINTS, id);
