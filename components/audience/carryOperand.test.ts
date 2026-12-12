import { carryOperand } from "./carryOperand";

const operand = (o: Partial<{ value: string; valueTo: string; values: string[] }>) => ({
  value: "",
  valueTo: "",
  values: [],
  ...o,
});

describe("a condition whose operator changes", () => {
  it("keeps the units when sub-units are switched off", () => {
    expect(carryOperand(operand({ values: ["d-1"] }), "in").values).toEqual(["d-1"]);
  });

  it("carries one value into a list and back", () => {
    expect(carryOperand(operand({ value: "d-1" }), "in_subtree").values).toEqual(["d-1"]);
    expect(carryOperand(operand({ values: ["d-1"] }), "eq").value).toBe("d-1");
  });

  it("does not pick one of several for a single-value operator", () => {
    expect(carryOperand(operand({ values: ["d-1", "d-2"] }), "eq").value).toBe("");
  });

  it("keeps a range's start when it becomes a single date", () => {
    expect(carryOperand(operand({ value: "2026-01-01", valueTo: "2026-02-01" }), "after")).toEqual(
      operand({ value: "2026-01-01" }),
    );
  });

  it("drops the value for an operator that takes none", () => {
    expect(carryOperand(operand({ value: "d-1", values: ["d-1"] }), "is_empty")).toEqual(operand({}));
  });
});
