import type { FormSummary } from "@/models/forms";
import { archivedForms, groupForms } from "./groupForms";

const form = (name: string, category: FormSummary["category"]): FormSummary => ({
  id: name,
  name,
  category,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  questionCount: 1,
  timesSent: 0,
  hasAnswers: false,
  archivedAt: null,
  updatedAt: "2026-12-14T10:00:00Z",
});

describe("groupForms", () => {
  const many = Array.from({ length: 10 }, (_, i) => form(`On ${String.fromCharCode(74 - i)}`, "ONBOARDING"));
  const forms = [...many, form("Exit interview", "OFFBOARDING"), form("Team pulse", "FEEDBACK")];

  it("keeps the chips' order, sorts A–Z and shows eight with the rest behind the category", () => {
    const groups = groupForms(forms, "", null);
    expect(groups.map((g) => g.category)).toEqual(["ONBOARDING", "OFFBOARDING", "FEEDBACK"]);
    expect(groups[0].forms).toHaveLength(8);
    expect(groups[0].forms[0].name).toBe("On A");
    expect(groups[0]).toMatchObject({ total: 10, more: true });
  });

  it("shows a picked category whole", () => {
    expect(groupForms(forms, "", "ONBOARDING")[0]).toMatchObject({ total: 10, more: false });
    expect(groupForms(forms, "", "ONBOARDING")[0].forms).toHaveLength(10);
  });

  it("searches across categories and drops empty groups", () => {
    expect(groupForms(forms, "PULSE", null).map((g) => g.category)).toEqual(["FEEDBACK"]);
  });

  it("puts the forms nobody filed in a last group, left out when a category is picked", () => {
    const withNone = [...forms, form("Office move survey", null)];
    expect(groupForms(withNone, "", null).map((g) => g.category)).toEqual(["ONBOARDING", "OFFBOARDING", "FEEDBACK", null]);
    expect(groupForms(withNone, "", "FEEDBACK").map((g) => g.category)).toEqual(["FEEDBACK"]);
  });

  it("lists the archive flat, A–Z, narrowed by the search and the chip", () => {
    const archive = [form("Zoo day", "EVENTS"), form("Alpha check-in", "ONBOARDING"), form("Beta", null)];
    expect(archivedForms(archive, "", null).map((f) => f.name)).toEqual(["Alpha check-in", "Beta", "Zoo day"]);
    expect(archivedForms(archive, "", "EVENTS").map((f) => f.name)).toEqual(["Zoo day"]);
    expect(archivedForms(archive, "BET", null).map((f) => f.name)).toEqual(["Beta"]);
  });
});
