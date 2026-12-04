import { bulkTargetFor, heldCountFor, offersAllMatching, shownSelection } from "./selection";
import type { FilterDTO } from "@/models/user/fields";

const archived: FilterDTO[] = [{ field: "sys:status", op: "eq", value: "ARCHIVED" }];

describe("Select all N", () => {
  it("is offered from the first tick when the table holds more", () => {
    expect(offersAllMatching(new Set(["a"]), 312, false)).toBe(true);
  });

  it("is not offered with nobody held", () => {
    expect(offersAllMatching(new Set(), 312, false)).toBe(false);
  });

  it("is not offered when the held rows are the whole table", () => {
    expect(offersAllMatching(new Set(["a", "b"]), 2, false)).toBe(false);
  });

  it("waits for the count rather than guessing it", () => {
    expect(offersAllMatching(new Set(["a", "b"]), null, false)).toBe(false);
  });

  it("stays up once the whole set is chosen, to say so and to clear it", () => {
    expect(offersAllMatching(new Set(["a", "b"]), 2, true)).toBe(true);
  });
});

describe("what a bulk edit is sent", () => {
  it("sends the table's query, not the loaded ids, once the whole set is chosen", () => {
    expect(bulkTargetFor(true, new Set(["a", "b"]), { filters: archived, q: "anna", drafts: "ONLY" })).toEqual({
      kind: "segment",
      filters: archived,
      q: "anna",
      drafts: "ONLY",
      samples: null,
    });
  });

  // DEMO_PLAN D1: with samples hidden, an edit over the whole filter must not reach them.
  it("carries Hide samples into the whole-set target", () => {
    expect(bulkTargetFor(true, new Set(["a"]), { filters: archived, samples: "EXCLUDE" })).toEqual({
      kind: "segment",
      filters: archived,
      q: null,
      drafts: null,
      samples: "EXCLUDE",
    });
  });

  it("sends the ids held otherwise", () => {
    expect(bulkTargetFor(false, new Set(["a", "b"]), { filters: archived })).toEqual({ kind: "ids", userIds: ["a", "b"] });
  });

  it("confirms the count of the whole set, not of the rows loaded", () => {
    expect(heldCountFor(true, new Set(["a", "b"]), 312)).toBe(312);
    expect(heldCountFor(false, new Set(["a", "b"]), 312)).toBe(2);
  });
});

describe("the rows shown ticked", () => {
  // The walk of 2026-12-02: "All 60 selected" sat over one ticked row and a half-ticked header.
  it("ticks every loaded row once the whole set is chosen", () => {
    expect([...shownSelection(true, ["a", "b", "c"], new Set(["a"]))]).toEqual(["a", "b", "c"]);
  });

  it("ticks only the rows held otherwise", () => {
    const held = new Set(["a"]);
    expect(shownSelection(false, ["a", "b", "c"], held)).toBe(held);
  });
});
