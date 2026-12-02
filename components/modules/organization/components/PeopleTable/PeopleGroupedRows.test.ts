import { groupFilter } from "./PeopleGroupedRows";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

describe("groupFilter — the condition that narrows the list to one band", () => {
  it("reads a team as many-valued and a department or an office as one value", () => {
    expect(groupFilter("TEAM", "t1", ["t1", "t2"])).toEqual({ field: "sys:team", op: "has_any", values: ["t1"] });
    expect(groupFilter("DEPARTMENT", "d1", ["d1"])).toEqual({ field: "sys:department", op: "in", values: ["d1"] });
    expect(groupFilter("OFFICE", "o1", ["o1"])).toEqual({ field: "sys:office", op: "in", values: ["o1"] });
  });

  it("makes the no-value band everybody outside every value, the people without one included", () => {
    expect(groupFilter("TEAM", null, ["t1", "t2"])).toEqual({
      field: "sys:team",
      op: "not_has_any",
      values: ["t1", "t2"],
      includeEmpty: true,
    });
  });

  it("asks nothing of the no-value band when the dimension has no values at all", () => {
    expect(groupFilter("OFFICE", null, [])).toBeNull();
  });
});
