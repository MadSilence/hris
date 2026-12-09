import type { PayLineDTO } from "@/models/salary";
import { payLineKey } from "./usePayLines";

const correction = (correctsPeriodStart: string): PayLineDTO => ({
  kind: "CORRECTION",
  amount: -600,
  correctsKind: "SALARY",
  correctsPeriodStart,
  dates: [],
  days: null,
  detail: null,
  extraKind: null,
  from: null,
  label: null,
  minutes: null,
  rate: null,
  segments: null,
  to: null,
});

describe("payLineKey", () => {
  it("tells apart two corrections of different months in one period", () => {
    expect(payLineKey(correction("2026-10-01"))).not.toBe(payLineKey(correction("2026-11-01")));
  });
});
