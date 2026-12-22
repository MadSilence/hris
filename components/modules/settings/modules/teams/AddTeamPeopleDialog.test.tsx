import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Team } from "@/models/teams";
import { AddTeamPeopleDialog } from "./AddTeamPeopleDialog";

const mockApply = jest.fn();
jest.mock("@/components/audience/assignment/actions/assignmentActions", () => ({
  assignmentApplyAction: (...given: unknown[]) => mockApply(...given),
}));
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeamPeople/useTeamPeople", () => ({
  useTeamPeople: () => ({
    data: [
      { id: "1", firstName: "Anna", lastName: "Berg", email: "a@x", departmentName: "Finance", teamIds: [] },
      { id: "2", firstName: "Bob", lastName: "Lind", email: "b@x", departmentName: "Sales", teamIds: ["t"] },
    ],
  }),
}));

const team = { id: "t", name: "Payments squad" } as Team;
const show = (onClose = jest.fn()) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AddTeamPeopleDialog team={team} onClose={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
};

describe("adding people to a team", () => {
  beforeEach(() => mockApply.mockReset());

  it("adds who is ticked and closes", async () => {
    mockApply.mockResolvedValue({ status: ActionStatus.SUCCESS });
    const onClose = show();
    fireEvent.click(screen.getByRole("checkbox", { name: /Anna Berg/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockApply).toHaveBeenCalledWith("/teams", "t", expect.objectContaining({ targetPayload: { userIds: ["1"] } }));
  });

  it("lists a member as one, with nothing to tick", () => {
    show();
    expect(screen.getByText("Already in this team")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  });

  it("stays open with the reason when the server refuses", async () => {
    mockApply.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not allowed here" });
    const onClose = show();
    fireEvent.click(screen.getByRole("checkbox", { name: /Anna Berg/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
    expect(await screen.findByText("Not allowed here")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
