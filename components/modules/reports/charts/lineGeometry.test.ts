import { fittedTicks } from "./lineGeometry";

describe("fittedTicks", () => {
  it("fits the axis to the values instead of starting at zero", () => {
    const [bottom, , top] = fittedTicks([132, 150, 171, 186], true);
    expect(bottom).toBeGreaterThan(0);
    expect(bottom).toBeLessThanOrEqual(132);
    expect(top).toBeGreaterThanOrEqual(186);
  });

  it("gives counts whole-number ticks only, however small", () => {
    for (const values of [[0, 1], [1, 1], [0, 3], [2, 5], [0, 1, 1, 2]]) {
      expect(fittedTicks(values, true).every(Number.isInteger)).toBe(true);
    }
  });

  it("keeps a flat line of a count off the floor", () => {
    expect(fittedTicks([1, 1, 1], true)).toEqual([0, 1, 2]);
  });

  it("lets a rate keep its fractions", () => {
    expect(fittedTicks([0.2, 0.9], false)).toEqual([0, 0.5, 1]);
  });
});
