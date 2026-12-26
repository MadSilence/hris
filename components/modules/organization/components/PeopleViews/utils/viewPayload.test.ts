import { applyPayload } from "./viewPayload";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import type { ViewPayload } from "@/models/peopleView";
import { partialMock } from "@/test/types";

const field = (id: string): FieldDTO =>
  partialMock<FieldDTO>({ id, key: id, label: id, isSystem: id.startsWith("sys:") });

describe("applyPayload", () => {
  it("treats a sort with no field id as no sort instead of throwing", () => {
    const payload = {
      columns: ["sys:first_name", "sys:email"],
      filters: [],
      sort: { field: "last_name", dir: "asc" },
    } as unknown as ViewPayload;

    const applied = applyPayload(payload, [field("sys:first_name"), field("sys:email")]);

    expect(applied.sort).toBeNull();
    expect(applied.columns.filter((c) => c.checked).map((c) => c.id)).toEqual(["sys:first_name", "sys:email"]);
  });
});

describe("applyPayload — a stored view is cleaned on read", () => {
  it("drops keys a filter no longer has, so a strict search body is not refused", () => {
    const stored = {
      columns: [],
      filters: [{ field: "sys:status", op: "eq", value: "ACTIVE", legacyFlag: true } as unknown as FilterDTO],
      sort: null,
    };
    const applied = applyPayload(stored, []);
    expect(applied.filters).toEqual([{ field: "sys:status", op: "eq", value: "ACTIVE" }]);
  });
});

describe("applyPayload — a filter the reader may not use", () => {
  it("is dropped and counted, so the server does not refuse the whole list", () => {
    const office = partialMock<FieldDTO>({ id: "sys:office", key: "office", label: "Office", isSystem: true, viewScopes: ["SELF"] });
    const name = partialMock<FieldDTO>({ id: "sys:first_name", key: "first_name", label: "First name", isSystem: true, configurable: false });
    const payload = {
      columns: [],
      filters: [{ field: "sys:office", op: "eq", value: "o1" }, { field: "sys:first_name", op: "eq", value: "Ann" }] as FilterDTO[],
      sort: null,
    };
    const applied = applyPayload(payload, [name], [name, office]);
    expect(applied.filters.map((f) => f.field)).toEqual(["sys:first_name"]);
    expect(applied.dropped).toBe(1);
  });
});
