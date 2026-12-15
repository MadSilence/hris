import { backWithNewForm } from "./newFormReturn";

describe("the editor's way back with a new form", () => {
  it("names the new form to the page that asked for one", () => {
    expect(backWithNewForm("/settings/automation/onboarding/t1?formFor=new-2", "f9"))
      .toBe("/settings/automation/onboarding/t1?formFor=new-2&form=f9");
  });

  it("leaves Back alone for a page that did not ask, or when no form was made", () => {
    expect(backWithNewForm("/forms", "f9")).toBe("/forms");
    expect(backWithNewForm("/settings/t1?formFor=new-2", null)).toBe("/settings/t1?formFor=new-2");
  });
});
