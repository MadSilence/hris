/**
 * @jest-environment node
 */
const forPerson = jest.fn();
jest.mock("@/api/modules/reviews/services", () => ({
  hrisApiReviewsService: { forPerson: (...args: unknown[]) => forPerson(...args) },
}));

import { runOperation } from "../registry";

const PERSON = "11111111-1111-4111-8111-111111111111";

describe("list_person_reviews", () => {
  it("passes on the person's packets in Java's order, newest cycle first, without the packet ids", async () => {
    forPerson.mockResolvedValue([
      { participantId: "p2", cycleId: "c2", cycleName: "H2 2026", status: "COLLECTING", shared: false, sharedAt: null, acknowledgedAt: null, finalRating: null, finalRatingLabel: null },
      { participantId: "p1", cycleId: "c1", cycleName: "H1 2026", status: "ACKNOWLEDGED", shared: true, sharedAt: "2026-07-01T00:00:00Z", acknowledgedAt: "2026-07-02T00:00:00Z", finalRating: 4, finalRatingLabel: "Exceeds" },
    ]);

    const out = (await runOperation("panel", "list_person_reviews", { personId: PERSON })) as {
      items: Record<string, unknown>[];
      total: number;
    };

    expect(forPerson).toHaveBeenCalledWith(PERSON);
    expect(out.items.map((i) => i.cycleName)).toEqual(["H2 2026", "H1 2026"]);
    expect(out.items[1]).toMatchObject({ finalRating: 4, finalRatingLabel: "Exceeds", status: "ACKNOWLEDGED" });
    expect(out.items[0]).not.toHaveProperty("participantId");
  });
});
