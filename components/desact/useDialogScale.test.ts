import { dialogScale } from "./useDialogScale";

describe("dialogScale", () => {
  it("leaves a window that fits as it is, on any screen", () => {
    expect(dialogScale(908, 1470, 956)).toBe(1);
    expect(dialogScale(1064, 1710, 1112)).toBe(1);
  });

  it("makes one that does not fit smaller with the screen, never under 80 %", () => {
    expect(dialogScale(969, 1470, 956)).toBeCloseTo(0.86, 2);
    expect(dialogScale(969, 1200, 800)).toBe(0.8);
  });

  it("never makes a window bigger, and leaves a phone's alone", () => {
    expect(dialogScale(1400, 2560, 1200)).toBe(1);
    expect(dialogScale(900, 390, 800)).toBe(1);
  });
});
