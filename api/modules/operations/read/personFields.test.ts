import { MASKED_VALUE } from "@/models/attribute/objectValueSummary";
import { NOT_VISIBLE } from "../operation";
import { personField } from "./personFields";
import { parseFilter, searchPeople } from "./searchPeople";

// A row as POST /users/search sends it: system fields under their own properties, never under `sys:` keys.
const row = {
  id: "u1",
  firstName: "Adaeze",
  lastName: "Balogun",
  jobId: "j1",
  jobName: "Senior Financial Analyst",
  department: { id: "d1", name: "Finance" },
  manager: null,
  teams: [{ id: "t1", name: "Payroll" }],
  status: "ACTIVE",
  custom: { "attr:a1": "Blue Card", "attr:a2": null },
};

describe("personField", () => {
  it("reads system fields from their own properties, with names beside ids", () => {
    expect(personField(row, "sys:job")).toEqual({ id: "j1", name: "Senior Financial Analyst" });
    expect(personField(row, "sys:department")).toEqual({ id: "d1", name: "Finance" });
    expect(personField(row, "sys:team")).toEqual(["Payroll"]);
    expect(personField(row, "sys:status")).toBe("ACTIVE");
  });

  it("calls a missing value empty only where the reader is known to see the field", () => {
    // The API leaves out an empty value exactly as it leaves out a withheld one.
    expect(personField(row, "sys:office", "yes")).toBeNull();
    expect(personField(row, "sys:office", "unknown")).toBe(NOT_VISIBLE);
    expect(personField(row, "attr:gone", "yes")).toBeNull();
    expect(personField(row, "attr:gone")).toBe(NOT_VISIBLE);
    expect(personField(row, "sys:manager", "yes")).toBeNull();
    expect(personField(row, "sys:no_such_field", "yes")).toBe(NOT_VISIBLE);
  });

  it("says a masked or withheld value is not visible rather than repeating the mask", () => {
    expect(personField(row, "attr:a1", "masked")).toBe(NOT_VISIBLE);
    expect(personField(row, "attr:a1", "yes")).toBe("Blue Card");
    expect(personField({ ...row, custom: { "attr:s": `${MASKED_VALUE} 1234` } }, "attr:s", "yes")).toBe(NOT_VISIBLE);
  });
});

describe("parseFilter", () => {
  it("keeps the colon inside a field key and builds the filter Java reads", () => {
    expect(parseFilter("sys:office:in:o1,o2")).toEqual({ field: "sys:office", op: "in", values: ["o1", "o2"] });
    expect(parseFilter("attr:4365bbbc:EQ:Europe/Berlin")).toEqual({ field: "attr:4365bbbc", op: "eq", value: "Europe/Berlin" });
    expect(parseFilter("sys:hire_date:between:2020-01-01,2021-01-01")).toEqual({
      field: "sys:hire_date",
      op: "between",
      value: "2020-01-01",
      valueTo: "2021-01-01",
    });
    expect(parseFilter("sys:office:o1")).toBeNull();
  });

  it("reads an emptiness filter without a value", () => {
    expect(parseFilter("sys:manager:is_empty")).toEqual({ field: "sys:manager", op: "is_empty" });
    expect(parseFilter("attr:4365bbbc:IS_NOT_EMPTY:")).toEqual({ field: "attr:4365bbbc", op: "is_not_empty" });
  });
});

describe("searchPeople", () => {
  it("refuses a filter with nothing to compare instead of answering with everyone", async () => {
    const out = (await searchPeople.handler({ filters: ["sys:manager:eq:"] })) as { error?: { message: string } };
    expect(out.error?.message).toMatch(/is_empty/);
  });
});
