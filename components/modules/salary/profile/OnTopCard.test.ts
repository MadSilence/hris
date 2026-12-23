import type { SalaryExtraDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { startsOn } from "./OnTopCard";

const extra = (over: Partial<SalaryExtraDTO>) => partialMock<SalaryExtraDTO>({ frequency: "MONTH", from: "2027-02-01", ...over });

describe("startsOn", () => {
  it("is the first day of a repeating extra that is still ahead", () => {
    expect(startsOn(extra({}), "2027-01-31")).toBe("2027-02-01");
  });
  it("is nothing once it is paid, nor for a one-off, which names its own date", () => {
    expect(startsOn(extra({}), "2027-02-01")).toBeNull();
    expect(startsOn(extra({ frequency: "ONCE" }), "2027-01-31")).toBeNull();
  });
});
