import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import type { TimeOffPolicy } from "@/models/timeOff";
import { TimeOffPolicyStatus, TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPoliciesSettingsComponent } from "./TimeOffPoliciesSettingsComponent";

let mockActions: string[] = [];
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => resource === "PEOPLE.TIME_OFF_POLICIES" && mockActions.includes(action),
}));
jest.mock("@/components/layout/SettingsPageHeader/SettingsPageHeader", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/modules/settings/shared/ExportDataModal", () => ({ ExportDataModal: () => null }));

const list = (policies: TimeOffPolicy[]) =>
  render(
    <TimeOffPoliciesSettingsComponent
      policies={policies}
      isLoading={false}
      onCreateAction={jest.fn()}
      onOpenAction={jest.fn()}
      onActivateAction={jest.fn()}
      onArchiveAction={jest.fn()}
      onUnarchiveAction={jest.fn()}
      onDeleteAction={jest.fn()}
      onDuplicateAction={jest.fn()}
    />,
  );
const draft = partialMock<TimeOffPolicy>({
  id: "p1",
  name: "Annual leave",
  status: TimeOffPolicyStatus.Draft,
  unit: TimeOffPolicyUnit.Days,
});
const menu = async () => {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /actions/i }));
  return screen.getAllByRole("menuitem").map((item) => item.textContent);
};

describe("TimeOffPoliciesSettingsComponent — what a reader may do", () => {
  it("leaves a view-only reader Open and nothing that writes", async () => {
    mockActions = ["VIEW"];
    list([draft]);
    expect(screen.queryByRole("button", { name: /add/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /export/i })).toBeNull();
    expect(await menu()).toEqual(["Open"]);
  });

  it("offers no creating from an empty list either", () => {
    mockActions = ["VIEW"];
    list([]);
    expect(screen.queryByRole("button", { name: /add/i })).toBeNull();
  });

  it("keeps the export for whoever edits policies, the writes for whoever manages them", async () => {
    mockActions = ["VIEW", "EDIT"];
    const { unmount } = list([draft]);
    expect(screen.getByRole("button", { name: /export/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add/i })).toBeNull();
    unmount();

    mockActions = ["VIEW", "EDIT", "MANAGE"];
    list([draft]);
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
    expect(await menu()).toEqual(["Open", "Duplicate", "Activate", "Delete"]);
  });
});
