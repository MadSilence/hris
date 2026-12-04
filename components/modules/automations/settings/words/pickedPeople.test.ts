import type { StepSpec } from "@/models/automations";
import { pickedPeople } from "./useAutomationWords";
import { policyHint } from "../steps/RecordSteps";
import { PEOPLE_EXTRAS } from "../people/PeoplePicker";
import { translatorFor } from "@/test/nextIntl";
import type { SettingsTranslator } from "../parts/problems";

jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: jest.fn() } }));

describe("automations' people pickers (NEED_TO_DISCUSS § 33 A2–A4, 2026-12-03)", () => {
  it("A4: reads the names of the people the steps pick — recipients and assignees, inside branches too", () => {
    const steps: StepSpec[] = [
      { id: "a", type: "NOTIFY", recipients: [{ kind: "USER", userId: "u2" }, { kind: "MANAGER" }], text: "x" },
      { id: "b", type: "CREATE_TASK", assignee: { kind: "USER", userId: "u1" }, title: "t" },
      { id: "c", type: "NOTIFY", recipients: [{ kind: "USER", userId: "u2" }], text: "y" },
    ];
    expect(pickedPeople({ steps })).toEqual(["u1", "u2"]);
    expect(pickedPeople(null)).toEqual([]);
  });

  it("A2: the people search is asked for the job beside the office", () => {
    expect(PEOPLE_EXTRAS).toEqual(["office", "job"]);
  });

  it("A3: a policy everyone is given reads 'Everyone', the rest their yearly amount", () => {
    const t = translatorFor("automationsSettings") as unknown as SettingsTranslator;
    expect(policyHint(t, { unlimitedQuota: false, yearlyQuota: 26 }, true)).toBe("Everyone");
    expect(policyHint(t, { unlimitedQuota: false, yearlyQuota: 26 }, false)?.replace(/ /g, " ")).toBe("26 days");
    expect(policyHint(t, { unlimitedQuota: true, yearlyQuota: null }, false)).toBe("No limit");
  });
});
