import { freeCopyName } from "./copyName";

describe("freeCopyName", () => {
  it("offers the copy's name when it is free", () => {
    expect(freeCopyName("Sales (copy)", ["Sales"])).toBe("Sales (copy)");
  });

  it("numbers it from two, ignoring case", () => {
    expect(freeCopyName("Sales (copy)", ["Sales", "sales (COPY)", "Sales (copy) 2"])).toBe("Sales (copy) 3");
  });
});
