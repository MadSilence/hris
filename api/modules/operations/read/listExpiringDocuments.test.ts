/**
 * @jest-environment node
 */
const sectionExpiring = jest.fn();
jest.mock("@/api/modules/signing/services", () => ({
  hrisApiSigningService: { sectionExpiring: (...args: unknown[]) => sectionExpiring(...args) },
}));

import { runOperation } from "../registry";

const PERSON = "11111111-1111-4111-8111-111111111111";

const row = (id: string, expiresOn: string, expiryState: string) => ({
  document: { id, name: `${id}.pdf`, categoryName: "Visa", expiresOn, expiryState },
  personId: PERSON,
  personName: "Ann Doe",
  askedOn: id === "b" ? "2026-12-01" : null,
});

type Result = { items: Record<string, unknown>[]; total: number };

beforeEach(() => sectionExpiring.mockReset());

describe("list_expiring_documents", () => {
  it("lists the company's expiring and expired documents, soonest first", async () => {
    sectionExpiring.mockResolvedValue([row("a", "2027-01-10", "EXPIRING"), row("b", "2026-11-30", "EXPIRED")]);

    const out = (await runOperation("panel", "list_expiring_documents", {})) as Result;

    expect(sectionExpiring).toHaveBeenCalledWith({});
    expect(out.items.map((i) => i.documentId)).toEqual(["b", "a"]);
    expect(out.items[0]).toMatchObject({ personName: "Ann Doe", expiryState: "EXPIRED", replacementAskedOn: "2026-12-01" });
  });

  it("narrows to one person through the section's own filter", async () => {
    sectionExpiring.mockResolvedValue([]);

    const out = (await runOperation("mcp", "list_expiring_documents", { personId: PERSON })) as Result;

    expect(sectionExpiring).toHaveBeenCalledWith({ personIds: [PERSON] });
    expect(out.total).toBe(0);
  });
});
