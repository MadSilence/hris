import type { AssignmentPreviewDTO } from "@/api/modules/assignments/dto";

const preview = jest.fn();
const apply = jest.fn();
const listTeams = jest.fn();
jest.mock("@/api/modules/assignments/services/hrisAssignmentsService", () => ({
  hrisApiAssignmentsService: {
    preview: (...a: unknown[]) => preview(...a),
    apply: (...a: unknown[]) => apply(...a),
  },
}));
jest.mock("@/api/modules/teams/services", () => ({ hrisTeamsService: { list: (...a: unknown[]) => listTeams(...a) } }));

import { assignmentKind } from "./assignment";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof assignmentKind.preview>[0]) => {
  const preview = await assignmentKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const args = { target: "team" as const, targetId: "t1", personIds: ["ann", "bob"], effectiveFrom: "2026-08-01" };
const request = { targetType: "USER", targetPayload: { userIds: ["ann", "bob"] }, effectiveFrom: "2026-08-01" };

const dto = (over: Partial<AssignmentPreviewDTO> = {}): AssignmentPreviewDTO => ({
  assignableType: "TEAM",
  assignableId: "t1",
  targetType: "USER",
  toCreate: [{ userId: "ann", firstName: "Ann", lastName: "Lee", email: "ann@x.io" }],
  toSkip: [{ userId: "bob", firstName: "Bob", lastName: "Ray", email: "bob@x.io", reason: "DUPLICATE" }],
  summary: { total: 2, created: 1, skipped: 1, failed: 0 },
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  listTeams.mockResolvedValue([{ id: "t1", name: "Platform" }]);
});

describe("propose_assignment", () => {
  it("shows who is assigned and who is skipped, by name, from the module's own preview", async () => {
    preview.mockResolvedValue(dto());
    const card = await shownPreview(args);
    expect(preview).toHaveBeenCalledWith("/teams", "t1", request);
    expect(card.title).toBe("Assign Ann Lee to Platform");
    expect(card.changes).toEqual([{ name: "Ann Lee", from: "", to: "Platform" }]);
    expect(card.from).toBe("2026-08-01");
    expect(card.warnings).toEqual(["Bob Ray is skipped: already has it."]);
    expect(card.blocked).toBeUndefined();
  });

  it("is blocked when everyone picked would be skipped", async () => {
    preview.mockResolvedValue(dto({ toCreate: [] }));
    expect((await shownPreview(args)).blocked).toBe("Nobody picked would be assigned to Platform.");
  });

  it("goes stale when who is assigned changed", async () => {
    preview.mockResolvedValue(dto());
    const before = (await shownPreview(args)).fingerprint;
    preview.mockResolvedValue(dto({ toCreate: [], toSkip: [] }));
    expect((await shownPreview(args)).fingerprint).not.toBe(before);
  });

  it("applies through the module's own apply", async () => {
    await assignmentKind.apply(args);
    expect(apply).toHaveBeenCalledWith("/teams", "t1", request);
  });
});
