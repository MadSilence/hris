/**
 * @jest-environment node
 */
const countries = jest.fn();
const types = jest.fn();
jest.mock("@/api/modules/timeOff/leaveLaw/services", () => ({ hrisLeaveLawService: { countries: () => countries() } }));
jest.mock("@/api/modules/timeOff/leaveTypes/services", () => ({ hrisLeaveTypesService: { list: () => types() } }));

import type { LeaveLawPolicyDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { ForbiddenError } from "@/components/clients/exceptions";
import { runOperation } from "../registry";
import { policyDraftOf, type PolicyDraftCard } from "./draftPolicy";

const law = (over: Partial<LeaveLawPolicyDTO> = {}): LeaveLawPolicyDTO => ({
  key: "annual", name: "Annual leave", category: LeaveTypeCategory.Vacation, line: "20 working days a year", paid: true, ownChoice: false, added: false,
  days: 20, per: "YEAR", counting: "WORKING_DAYS", carryOver: { max: null, months: 3 }, waitMonths: null, paidFirstDays: null, noteFromDay: null, ...over,
});
const germany = (...policies: LeaveLawPolicyDTO[]) => ({ countryCode: "DE", own: true, policies });
const run = (args: Record<string, unknown> = {}) =>
  runOperation("panel", "draft_time_off_policy", { name: "Annual leave", category: "VACATION", days: "20", carryOver: "ALL", carryOverMonths: 3, ...args }) as Promise<
    PolicyDraftCard & { note: string; error?: { message: string } }
  >;

beforeEach(() => {
  countries.mockResolvedValue([germany(law()), { countryCode: "FR", own: false, policies: [law({ days: 25 })] }]);
  types.mockResolvedValue([
    { id: "old", category: "VACATION", status: "ARCHIVED", position: 0 },
    { id: "vac", category: "VACATION", status: "ACTIVE", position: 1 },
    { id: "sick", category: "SICK", status: "ACTIVE", position: 2 },
  ]);
});

describe("draft_time_off_policy", () => {
  it("keeps what was said and leaves the rest open, in the company's own category", async () => {
    const out = await run({ days: "22,5", waitMonths: 3, yearStart: "04-01", noticeDays: 0 });
    expect(out.categoryId).toBe("vac");
    expect(out.policy).toEqual({
      name: "Annual leave", description: null, category: "VACATION", days: 22.5, per: "YEAR", counting: "WORKING_DAYS", given: "AT_ONCE",
      fromStartDate: false, yearStart: { day: 1, month: 4 }, carryOver: { days: null, months: 3 }, waitMonths: 3, noticeDays: 0,
      noteFromDay: null, paid: true, paidFirstDays: null, belowZeroDays: null,
    });
    expect(policyDraftOf(out)).toEqual({ policy: out.policy, categoryId: "vac", law: out.law });
  });

  it.each([
    [{ days: undefined }, /Ask how many days/],
    [{ days: "many" }, /Ask how many days/],
    [{ carryOver: "SOME" }, /Ask how many unused days/],
    [{ yearStart: "02-31" }, /yearStart/],
    [{ category: "PARENTAL" }, /no category of this kind/],
  ])("asks rather than guesses: %j", async (args, words) => {
    expect((await run(args)).error?.message).toMatch(words);
  });

  it("passes on the refusal of whoever may not manage policies", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    countries.mockRejectedValue(new ForbiddenError("no", { status: 403, code: "E00403" }));
    expect(await run()).toMatchObject({ error: { code: "E00403" } });
  });

  describe("beside the law", () => {
    it("compares with the company's own country, and finds nothing where nothing differs", async () => {
      const out = await run();
      expect(out.law).toEqual([{ countryCode: "DE", policy: { name: "Annual leave", line: "20 working days a year" }, differences: [] }]);
      expect(out.note).toMatch(/compared with the law/);
    });

    it("lists every number that differs, and which of them give less", async () => {
      const { law: found } = await run({ days: "15", carryOver: "SOME", carryOverDays: "5", carryOverMonths: 6, waitMonths: 6, paidFirstDays: 10, noteFromDay: 3 });
      expect(found[0].differences.map((d) => [d.yours.what, d.below])).toEqual([["days", true], ["carryOver", true], ["wait", true], ["paid", true], ["note", true]]);
    });

    it("says more than the law asks as a difference, never as less", async () => {
      const { law: found } = await run({ days: "30", carryOverMonths: 12 });
      expect(found[0].differences.map((d) => [d.yours.what, d.below])).toEqual([["days", false], ["carryOver", false]]);
    });

    it("counts a period's days as a year's, and claims nothing of days counted another way", async () => {
      expect((await run({ days: "5", per: "QUARTER" })).law[0].differences).toEqual([]);
      countries.mockResolvedValue([germany(law({ days: 28, counting: "CALENDAR_DAYS" }))]);
      expect((await run({ days: "20" })).law[0].differences[0]).toMatchObject({ yours: { what: "days" }, below: false });
      countries.mockResolvedValue([germany(law())]);
      expect((await run({ days: "18", counting: "CALENDAR_DAYS" })).law[0].differences[0]).toMatchObject({ below: true });
    });

    it("reads a limit under a law that has none as less, and no limit as enough", async () => {
      countries.mockResolvedValue([germany(law({ days: null, carryOver: null }))]);
      expect((await run({ carryOver: "NONE", carryOverMonths: undefined })).law[0].differences[0]).toMatchObject({ yours: { days: 20 }, law: { days: null }, below: true });
      countries.mockResolvedValue([germany(law())]);
      expect((await run({ unlimited: true, days: undefined })).law[0].differences.every((d) => !d.below)).toBe(true);
    });

    it("never calls less what the law does not ask for", async () => {
      countries.mockResolvedValue([germany(law({ ownChoice: true }))]);
      expect((await run({ days: "10" })).law[0].differences[0]).toMatchObject({ below: false });
    });

    it("takes the country that was named, and says when there is no law to compare with", async () => {
      expect((await run({ countryCode: "fr" })).law).toMatchObject([{ countryCode: "FR", differences: [{ yours: { days: 20 }, law: { days: 25 }, below: true }] }]);
      const none = await run({ countryCode: "US" });
      expect(none.law).toEqual([]);
      expect(none.note).toMatch(/not compared with any law/);
      const noKind = await run({ category: "SICK" });
      expect(noKind.law).toEqual([{ countryCode: "DE", policy: null, differences: [] }]);
      expect(noKind.note).toMatch(/not compared with any law/);
    });

    it("asks which of several is meant, once", async () => {
      countries.mockResolvedValue([germany(law({ key: "a", name: "Annual" }), law({ key: "b", name: "Study", days: 5 }))]);
      expect((await run()).error?.message).toMatch(/a \(Annual\), b \(Study\)/);
      expect((await run({ lawKey: "b" })).law[0].policy?.name).toBe("Study");
      expect((await run({ lawKey: "NONE" })).law[0].policy).toBeNull();
    });
  });
});
