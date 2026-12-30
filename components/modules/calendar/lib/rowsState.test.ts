import { ForbiddenError } from "@/components/clients/exceptions";
import { rowsState } from "@/components/modules/calendar/lib/rowsState";

const fine = { isError: false, error: null, data: [] };
const failed = { isError: true, error: new Error("x"), data: undefined };

describe("rowsState", () => {
  it("gives the rows up to the first read that failed with nothing to show", () => {
    const later = { ...failed };
    expect(rowsState([fine, failed, later], false).lost).toBe(failed);
  });

  it("gives them up when the leave of newly loaded days fails, though the people are there", () => {
    expect(rowsState([fine, fine, failed], false).lost).toBe(failed);
  });

  it("keeps the rows through a failed re-read, but not through a refusal", () => {
    expect(rowsState([{ ...failed, data: [] }], false).lost).toBeUndefined();
    const refused = { isError: true, error: new ForbiddenError("no"), data: [] };
    expect(rowsState([refused], false).lost).toBe(refused);
  });

  it("waits only while nothing has failed", () => {
    expect(rowsState([fine], true).waiting).toBe(true);
    expect(rowsState([failed], true).waiting).toBe(false);
  });
});
