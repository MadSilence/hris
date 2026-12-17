/** The person's clock against the reader's: the same, or so many hours ahead or behind. */
export type ClockOffset = { kind: "same" } | { kind: "ahead" | "behind"; hours: number };

export function clockOffset(minutesAheadOfReader: number | null | undefined): ClockOffset {
  const minutes = Math.round(minutesAheadOfReader ?? 0);
  if (minutes === 0) return { kind: "same" };
  // Zones are whole quarter hours at most — 5.75 h for Nepal — so two decimals always say it exactly.
  const hours = Math.round((Math.abs(minutes) / 60) * 100) / 100;
  return { kind: minutes > 0 ? "ahead" : "behind", hours };
}

type Words = {
  same: () => string;
  ahead: (hours: string) => string;
  behind: (hours: string) => string;
  withHours: (offset: string, from: string, to: string) => string;
};

/**
 * The small line under "14:32 in Vilnius": "1 h ahead of you · works 9:00–17:30", "Same time as you", or without the
 * hours for somebody who has none. `number` and `time` are the page's formatters.
 */
export function offsetLine(
  words: Words,
  minutesAheadOfReader: number | null | undefined,
  hours: { from: string; to: string } | null | undefined,
  number: (n: number) => string,
  time: (hhmm: string) => string,
): string {
  const offset = clockOffset(minutesAheadOfReader);
  const said =
    offset.kind === "same" ? words.same() : offset.kind === "ahead" ? words.ahead(number(offset.hours)) : words.behind(number(offset.hours));
  return hours ? words.withHours(said, time(hours.from), time(hours.to)) : said;
}
