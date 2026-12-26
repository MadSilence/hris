import type { SalaryExtraDTO } from "@/models/salary";
import { endsWhenTaken } from "./OnTopCard";

const extra = (over: Partial<SalaryExtraDTO>) => ({ frequency: "MONTH", paid: true, ...over }) as SalaryExtraDTO;

describe("taking an extra away", () => {
  it("ends an allowance already paid, removes one never paid and a one-off", () => {
    expect(endsWhenTaken(extra({}))).toBe(true);
    expect(endsWhenTaken(extra({ paid: false }))).toBe(false);
    expect(endsWhenTaken(extra({ frequency: "ONCE" }))).toBe(false);
  });
});
