import { isUuid } from "./isUuid";

it("knows a record's id from a key, a part of one and a longer text", () => {
  expect(isUuid("4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b")).toBe(true);
  expect(isUuid("4B0F7A3E-1C2D-0E5F-0A9B-0C1D2E3F4A5B")).toBe(true);
  for (const text of ["", "report.headcount", "4b0f7a3e-1c2d", "x4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b", "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b/"]) {
    expect(isUuid(text)).toBe(false);
  }
});
