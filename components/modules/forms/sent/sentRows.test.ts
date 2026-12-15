import type { SendingRow } from "@/models/forms";
import { canRemind, filterSendings, groupByMonth, statusOf } from "./sentRows";

const row = (over: Partial<SendingRow>): SendingRow => ({
  id: "s",
  formId: "f",
  name: "Team pulse",
  repeated: false,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  to: "EVERYONE",
  person: null,
  label: null,
  recipients: 10,
  answered: 3,
  dueOn: null,
  sentAt: "2026-12-10T09:00:00Z",
  closedAt: null,
  anonymous: false,
  remindable: 7,
  fromProcess: false,
  ...over,
});

const today = new Date(2026, 11, 14);

describe("statusOf", () => {
  it("reads closed, then done, then due", () => {
    expect(statusOf(row({ closedAt: "2026-12-12T10:00:00Z", answered: 10 }), today).kind).toBe("CLOSED");
    expect(statusOf(row({ answered: 10, dueOn: "2026-12-15" }), today).kind).toBe("DONE");
    expect(statusOf(row({ dueOn: "2026-12-16" }), today)).toEqual({ kind: "DUE", on: "2026-12-16", soon: true });
    expect(statusOf(row({ dueOn: "2026-12-17" }), today)).toMatchObject({ soon: false });
    expect(statusOf(row({}), today).kind).toBe("OPEN");
  });
});

describe("the list", () => {
  it("groups by month, newest first", () => {
    const groups = groupByMonth([
      row({ id: "a", sentAt: "2026-11-03T09:00:00Z" }),
      row({ id: "b", sentAt: "2026-12-10T09:00:00Z" }),
      row({ id: "c", sentAt: "2026-12-01T09:00:00Z" }),
    ]);
    expect(groups.map((g) => g.rows.map((r) => r.id))).toEqual([["b", "c"], ["a"]]);
  });

  it("filters by state and finds a person or a group", () => {
    const rows = [row({ id: "a", closedAt: "2026-12-01T00:00:00Z" }), row({ id: "b", label: "Engineering" })];
    expect(filterSendings(rows, "OPEN", "").map((r) => r.id)).toEqual(["b"]);
    expect(filterSendings(rows, "ALL", "engin").map((r) => r.id)).toEqual(["b"]);
  });

  it("offers Remind only while open and somebody is waiting", () => {
    expect(canRemind(row({}))).toBe(true);
    expect(canRemind(row({ remindable: 0 }))).toBe(false);
    expect(canRemind(row({ closedAt: "2026-12-01T00:00:00Z" }))).toBe(false);
  });
});
