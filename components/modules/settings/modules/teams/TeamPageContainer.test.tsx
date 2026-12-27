import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { Team } from "@/models/teams";
import TeamPageContainer from "./TeamPageContainer";

let mockTeams: Team[] = [];
const mockSave = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({ useUnsavedChangesGuard: () => ({ pendingHref: null }) }));
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeams/useTeams", () => ({ useTeams: () => ({ data: mockTeams }) }));
jest.mock("@/components/modules/settings/modules/teams/hooks/useUpdateTeam/useUpdateTeam", () => ({
  useUpdateTeam: () => ({ mutateAsync: mockSave }),
}));
jest.mock("@/components/modules/settings/shared/UnitActions", () => ({ UnitActions: () => null }));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));
jest.mock("./TeamMembers", () => ({ TeamMembers: () => null }));

const team = partialMock<Team>({ id: "t", name: "Design", status: "ACTIVE", lead: null, memberCount: 0, version: 1 });

it("leaves alone a lead who started while the team was being renamed", async () => {
  mockSave.mockResolvedValue(undefined);
  mockTeams = [team];
  const { rerender } = render(<TeamPageContainer teamId="t" />);
  fireEvent.change(screen.getByRole("textbox", { name: /Name/ }), { target: { value: "Brand" } });

  mockTeams = [{ ...team, lead: { id: "anna", firstName: "Anna", lastName: "Berg", avatarUrl: null } }];
  rerender(<TeamPageContainer teamId="t" />);
  fireEvent.click(screen.getByRole("button", { name: /Save/ }));

  await waitFor(() => expect(mockSave).toHaveBeenCalled());
  expect(mockSave.mock.calls[0][0]).toMatchObject({ name: "Brand", version: 1 });
  expect(mockSave.mock.calls[0][0]).not.toHaveProperty("leadId");
});
