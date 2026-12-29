/**
 * @jest-environment node
 */
const overview = jest.fn();
const listCycles = jest.fn();
jest.mock("@/api/modules/reviews/services", () => ({
  hrisApiReviewsService: { overview: (...a: unknown[]) => overview(...a), listCycles: () => listCycles() },
}));

import { runOperation } from "../registry";

const CYCLE = "11111111-1111-4111-8111-111111111111";
const kind = (k: string, anonymous = false) => ({ kind: k, anonymous, opensOn: null, opened: true, dueOn: "2026-12-01" });
const assignment = (id: string, k: string, status: string, overdue = false) => ({
  id, participantId: "p1", kind: k, reviewer: { userId: `u-${id}`, name: `Reviewer ${id}` }, status, reason: "secret reason", dueOn: "2026-12-01",
  overdue, submittedAt: null, nudgedAt: null,
});

describe("get_review_cycle_status", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    overview.mockResolvedValue({
      cycle: { id: CYCLE, name: "H2 2026", status: "ACTIVE", kinds: [kind("SELF"), kind("MANAGER"), kind("UPWARD", true)] },
      people: [{ participantId: "p1", subject: { userId: "u1", name: "Ann Lee" }, status: "AWAITING_APPROVAL", finalRating: 4.2, calibrated: true }],
      reviewers: [],
      assignments: [
        assignment("1", "SELF", "SUBMITTED"),
        assignment("2", "MANAGER", "OPEN", true),
        assignment("3", "UPWARD", "OPEN", true),
        assignment("4", "UPWARD", "DECLINED"),
      ],
      canReadResults: true,
    });
  });

  it("counts what is in, by kind and stage, and names who is late", async () => {
    const out = (await runOperation("panel", "get_review_cycle_status", { cycleId: CYCLE })) as Record<string, unknown>;
    expect(out).toMatchObject({
      reviews: 3, submitted: 1, people: 1, stages: { COLLECTING: 0, AWAITING_APPROVAL: 1 },
      byKind: [{ kind: "SELF", reviews: 1, submitted: 1, late: 0 }, { kind: "MANAGER", late: 1 }, { kind: "UPWARD", reviews: 1, declined: 1, late: 1 }],
    });
    expect((out.late as { items: unknown[] }).items).toEqual([
      { reviewer: "Reviewer 2", kind: "MANAGER", about: "Ann Lee", dueOn: "2026-12-01" },
      { reviewer: "Reviewer 3", kind: "UPWARD", dueOn: "2026-12-01" },
    ]);
  });

  it("carries no rating, no answer and no reason, whatever the overview holds", async () => {
    const text = JSON.stringify(await runOperation("panel", "get_review_cycle_status", { cycleId: CYCLE }));
    expect(text).not.toMatch(/rating|4\.2|calibrated|secret reason/i);
  });

  it("lists the cycles when none is named, and does not exist outside noddo", async () => {
    listCycles.mockResolvedValue([{ id: CYCLE, name: "H2 2026", status: "ACTIVE", participants: 9, assignments: 20, submitted: 12, overdue: 3, nextDueOn: null }]);
    expect(await runOperation("panel", "get_review_cycle_status", {})).toMatchObject({ items: [{ cycleId: CYCLE, reviews: 20, submitted: 12, late: 3 }] });
    expect(await runOperation("mcp", "get_review_cycle_status", {})).toMatchObject({ error: { code: "UNKNOWN_OPERATION" } });
  });
});
