/**
 * @jest-environment node
 */
const listCompany = jest.fn();
jest.mock("@/api/modules/users/modules/scheduledChanges/services", () => ({
  hrisUserScheduledChangesService: { listCompany: (...args: unknown[]) => listCompany(...args) },
}));

import { runOperation } from "../registry";

const change = (kind: string, effectiveAt: string) => ({
  id: "c-" + kind,
  kind,
  labelKey: kind,
  effectiveAt,
  scheduledBy: { id: "hr", name: "Hanna" },
  scheduledAt: null,
  canCancel: true,
  canReschedule: true,
  rescheduleDate: null,
  fieldId: "sys:status",
  operation: "SET",
  value: { id: "ARCHIVED", name: null },
  subject: null,
});

describe("list_scheduled_changes", () => {
  beforeEach(() => listCompany.mockReset());

  it("passes the window to Java and names whom each change is for, in Java's order", async () => {
    listCompany.mockResolvedValue([
      { person: { id: "p1", name: "Ada Lovelace" }, change: change("TERMINATION", "2026-12-20") },
      { person: { id: "p2", name: "Bob Hope" }, change: change("INVITATION", "2027-01-05") },
    ]);

    const out = (await runOperation("panel", "list_scheduled_changes", { from: "2026-12-12", to: "2027-01-12" })) as {
      items: Record<string, unknown>[];
    };

    expect(listCompany).toHaveBeenCalledWith("2026-12-12", "2027-01-12");
    expect(out.items.map((i) => i.personName)).toEqual(["Ada Lovelace", "Bob Hope"]);
    expect(out.items[0]).toMatchObject({ personId: "p1", kind: "TERMINATION", effectiveAt: "2026-12-20", scheduledBy: "Hanna" });
    expect(out.items[0]).not.toHaveProperty("canCancel");
  });

  it("refuses a window that runs backwards or past a year, without asking Java", async () => {
    const backwards = (await runOperation("panel", "list_scheduled_changes", { from: "2026-12-12", to: "2026-12-01" })) as {
      error?: { code: string };
    };
    const tooLong = (await runOperation("panel", "list_scheduled_changes", { from: "2026-12-12", to: "2028-12-12" })) as {
      error?: { code: string };
    };

    listCompany.mockResolvedValue([]);
    expect(await runOperation("panel", "list_scheduled_changes", { from: "2027-06-01", to: "2028-06-01" })).not.toHaveProperty("error");
    listCompany.mockClear();
    expect(await runOperation("panel", "list_scheduled_changes", { from: "2027-06-01", to: "2028-06-02" })).toMatchObject({
      error: { message: "The window is at most 366 days; ask for a shorter one." },
    });

    expect(backwards.error?.code).toBe("INVALID_ARGUMENTS");
    expect(tooLong.error?.code).toBe("INVALID_ARGUMENTS");
    expect(listCompany).not.toHaveBeenCalled();
  });
});
