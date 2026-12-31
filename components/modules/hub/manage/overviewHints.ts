import type { Overview } from "@/models/hub";

/**
 * The hint beside *Must-read pages open*: none when there is no such page at all; with none open but some past the
 * deadline it counts those, as its neighbour *Missed the deadline* does.
 */
export const mustReadHint = (
  o: Pick<Overview, "openMustRead" | "openAgreed" | "openNeeded" | "missedPages">,
):
  | { key: "agreedOf"; values: { agreed: number; needed: number } }
  | { key: "pastDeadline"; values: { count: number } }
  | null =>
  o.openMustRead > 0
    ? { key: "agreedOf", values: { agreed: o.openAgreed, needed: o.openNeeded } }
    : o.missedPages > 0
      ? { key: "pastDeadline", values: { count: o.missedPages } }
      : null;
