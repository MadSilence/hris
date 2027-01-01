import type { ProposalDTO, ProposalKind } from "@/api/modules/proposals";
import { hrisApiProposalsService } from "@/api/modules/proposals";
import { proposing, SHOWN_FOR_THE_EDITOR } from "./proposing";

jest.mock("@/api/modules/proposals/services", () => ({
  hrisApiProposalsService: { propose: jest.fn() },
}));

const propose = hrisApiProposalsService.propose as jest.Mock;

const kind: ProposalKind<{ day: string }> = {
  operation: "propose_thing",
  preview: async ({ day }) => ({
    title: { key: "title.attendanceEntry", values: { duration: "1:00", date: { date: day } } },
    changes: [{ name: { key: "row.time" }, from: "", to: "09:00–10:00" }],
    warnings: [{ key: "warning.alreadyLogged", values: { span: "08:00–09:00", hasNote: "no", note: "" } }],
    fingerprint: "f",
  }),
  apply: jest.fn(),
  edit: async () => ({ kind: "profile", personId: "u1" }),
};

const stored = (origin: string): Partial<ProposalDTO> => ({
  id: "p1",
  origin,
  link: "https://acme.noddo.test/proposals/p1",
  createdAt: "2026-12-11T12:10:00Z",
  expiresAt: "2026-12-11T12:30:00Z",
});

const op = proposing(kind, { health: "none", description: "d", inputSchema: { type: "object", properties: {}, additionalProperties: false } });

describe("a propose tool", () => {
  it("is on both doors", () => {
    expect(op.doors).toEqual(["panel", "mcp"]);
  });

  it("hands the panel the card in keys and the model the same card in English", async () => {
    propose.mockResolvedValue(stored("assistant"));
    const result = (await op.handler({ day: "2026-07-13" })) as { proposal: Record<string, unknown>; note: string };
    expect(result.note).toMatch(/press Apply, within 20 minutes\.$/);
    expect(result.proposal.card).toMatchObject({ title: { key: "title.attendanceEntry" } });
    expect(result.proposal.summary).toEqual({
      title: "Log 1:00 of work on 2026-07-13",
      changes: [{ name: "Time", from: "", to: "09:00–10:00" }],
      warnings: ["Already logged: 08:00–09:00."],
    });
    expect(result.proposal.edit).toEqual({ kind: "profile", personId: "u1" });
    expect(result.proposal.expiresAt).toBe("2026-12-11T12:30:00Z");
  });

  it("tells the model a report is saved in its editor, since its card has no Apply", async () => {
    propose.mockResolvedValue(stored("assistant"));
    const report = proposing(
      { ...kind, edit: async () => ({ kind: "report", name: "Headcount", definition: { measures: [] } }) } as unknown as ProposalKind<{ day: string }>,
      { health: "none", description: "d", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
    );
    const result = (await report.handler({ day: "2026-07-13" })) as { note: string };
    expect(result.note).toBe(SHOWN_FOR_THE_EDITOR);
    expect(result.note).not.toContain("Apply");
  });

  it("gives an outside client the English words and the link its person applies it at, and no card", async () => {
    propose.mockResolvedValue(stored("mcp"));
    const result = (await op.handler({ day: "2026-07-13" })) as { proposal: Record<string, unknown>; note: string };
    expect(result.note).toMatch(/apply it there, within 20 minutes\.$/);
    expect(result.proposal).toEqual({
      id: "p1",
      link: "https://acme.noddo.test/proposals/p1",
      expiresAt: "2026-12-11T12:30:00Z",
      summary: expect.objectContaining({ title: "Log 1:00 of work on 2026-07-13" }),
    });
  });
});
