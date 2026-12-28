import type { AnswerCount, FileAnswer, QuestionSummary, Sending, SendingPerson } from "@/models/forms";

/** A whole per cent; nothing of nothing is 0, not NaN. */
export const percent = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Days from one ISO day to another, counted on the calendar, not in hours. */
export const daysBetween = (fromIso: string, toIso: string): number => {
  const [fy, fm, fd] = fromIso.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = toIso.slice(0, 10).split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
};

export type DueWhen = { kind: "today" } | { kind: "tomorrow" } | { kind: "inDays"; days: number } | { kind: "passed" };

/** "Today" / "Tomorrow" / "In {n} days" under the due date. */
export const dueWhen = (dueOn: string, today: string): DueWhen => {
  const days = daysBetween(today, dueOn);
  if (days < 0) return { kind: "passed" };
  if (days === 0) return { kind: "today" };
  if (days === 1) return { kind: "tomorrow" };
  return { kind: "inDays", days };
};

/** How many the header's Remind reaches: nobody once it is closed, and only those not yet reminded today. */
export const remindableCount = (sending: Pick<Sending, "row">): number =>
  sending.row.closedAt ? 0 : Math.max(0, sending.row.remindable);

export type PeopleChip = "ALL" | "WAITING" | "ANSWERED";

/** The People tab's list: the chip, then the search over name, job title and team. The server's A–Z order is kept. */
export const filterPeople = (people: SendingPerson[], chip: PeopleChip, query: string): SendingPerson[] => {
  const q = query.trim().toLocaleLowerCase();
  return people.filter((p) => {
    if (chip === "WAITING" && p.answered) return false;
    if (chip === "ANSWERED" && !p.answered) return false;
    if (!q) return true;
    const who = p.person;
    return [who?.name, who?.jobTitle, who?.team].some((s) => (s ?? "").toLocaleLowerCase().includes(q));
  });
};

/** The people whose answers this reader may open, in the list's order — the person window's pager walks them. */
export const answeredOnly = (people: SendingPerson[]): SendingPerson[] => people.filter((p) => p.answered && p.mayRead);

export type CardKind = "SCALE" | "SHARES" | "FILES" | "NUMBER" | "DATE" | "TEXT";

/** Which card a question's totals make: a profile field question answers in its field's shape, read off what came back. */
export const cardKind = (q: QuestionSummary): CardKind => {
  if (q.type === "SCALE") return "SCALE";
  if (q.type === "FILE") return "FILES";
  if (q.counts) return "SHARES";
  if (q.type === "NUMBER" || q.average !== null) return "NUMBER";
  if (q.type === "DATE" || (typeof q.lowest === "string" && /^\d{4}-\d{2}-\d{2}/.test(q.lowest))) return "DATE";
  return "TEXT";
};

/** Yes and No arrive as `YES` / `NO`; an option arrives as itself. */
export const isYesNo = (counts: AnswerCount[]): boolean =>
  counts.length === 2 && counts[0].answer === "YES" && counts[1].answer === "NO";

export const isFileAnswer = (value: unknown): value is FileAnswer =>
  typeof value === "object" && value !== null && typeof (value as FileAnswer).fileId === "string";

/** A file someone answered with, read through the session; `sending` tells the server which sending it is read from. */
export const fileHref = (file: FileAnswer, sendingId: string | null): string =>
  `/api/forms/files/${encodeURIComponent(file.fileId)}${sendingId ? `?sending=${encodeURIComponent(sendingId)}` : ""}`;

/** A blank answer: a question skipped, or emptied. */
export const isBlank = (value: unknown): boolean =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
