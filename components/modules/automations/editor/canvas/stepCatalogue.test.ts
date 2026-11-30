import { filterGroups } from "./stepCatalogue";
import type { AutomationStepType } from "@/models/automations";

const nameOf = (type: AutomationStepType) => type;

describe("filterGroups", () => {
  it("never offers Send a survey, even when the catalogue still lists it (FIXES A8)", () => {
    const offered = filterGroups(["CREATE_TASK", "SEND_SURVEY", "NOTIFY"], "", nameOf).flatMap((g) => g.types);

    expect(offered).toEqual(["CREATE_TASK", "NOTIFY"]);
  });

  it("keeps only the steps the catalogue offers, by a search over their names", () => {
    expect(filterGroups(["CREATE_TASK", "NOTIFY", "SEND_EMAIL"], "send", nameOf))
      .toEqual([{ key: "tell", types: ["SEND_EMAIL"] }]);
  });
});
