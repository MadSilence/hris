/**
 * @jest-environment node
 */
import { partialMock } from "@/test/types";
import type { ProposalDTO } from "../dto";

const get = jest.fn();
const claim = jest.fn();
const result = jest.fn();
jest.mock("../clients", () => ({
  hrisApiProposalsClient: {
    get: (...a: unknown[]) => get(...a),
    claim: (...a: unknown[]) => claim(...a),
    result: (...a: unknown[]) => result(...a),
  },
}));

const apply = jest.fn();
const preview = jest.fn();
let takesComment = true;
jest.mock("../kinds", () => ({
  kindOf: () => ({
    operation: "propose_time_off_decision",
    preview: (...a: unknown[]) => preview(...a),
    apply: (...a: unknown[]) => apply(...a),
    ...(takesComment ? { takesComment: true } : {}),
  }),
}));

import { hrisApiProposalsService } from "./hrisApiProposalsService";

const stored = partialMock<ProposalDTO>({
  id: "p1",
  operation: "propose_time_off_decision",
  args: { requestId: "r1", decision: "REJECT", comment: "Drafted" },
  preview: { title: "Reject", changes: [], fingerprint: "f" },
});

describe("applying a proposal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    takesComment = true;
    get.mockResolvedValue(stored);
    preview.mockResolvedValue({ title: "Reject", changes: [], fingerprint: "f" });
    apply.mockResolvedValue({ id: "r1" });
    result.mockImplementation(async (_id: string, status: string, _code: unknown, value: unknown) => ({ ...stored, status, result: value }));
  });

  it("sends the comment typed on the card in place of the drafted one, and none when it was cleared", async () => {
    await hrisApiProposalsService.apply("p1", { comment: "  Not this week  " });
    expect(apply).toHaveBeenLastCalledWith({ requestId: "r1", decision: "REJECT", comment: "Not this week" });
    await hrisApiProposalsService.apply("p1", { comment: " " });
    expect(apply).toHaveBeenLastCalledWith({ requestId: "r1", decision: "REJECT", comment: undefined });
    await hrisApiProposalsService.apply("p1");
    expect(apply).toHaveBeenLastCalledWith({ requestId: "r1", decision: "REJECT", comment: "Drafted" });
  });

  it("gives a comment only to a kind that takes one", async () => {
    takesComment = false;
    await hrisApiProposalsService.apply("p1", { comment: "Ignored" });
    expect(apply).toHaveBeenLastCalledWith({ requestId: "r1", decision: "REJECT", comment: "Drafted" });
  });

  it("returns what the write answered with the applied proposal", async () => {
    apply.mockResolvedValue({ id: "new", approverName: "Sarah Wilson" });
    result.mockResolvedValue({ ...stored, status: "APPLIED", result: null });
    expect((await hrisApiProposalsService.apply("p1")).result).toEqual({ id: "new", approverName: "Sarah Wilson" });
  });
});
