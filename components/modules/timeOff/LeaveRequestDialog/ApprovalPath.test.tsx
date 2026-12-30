import { render, screen } from "@testing-library/react";
import type { TimeOffApprovalStepDTO, TimeOffApprovalStepState } from "@/api/modules/timeOff/timeOffRequests/dto";
import { partialMock } from "@/test/types";
import { ApprovalPath, pathOf } from "./ApprovalPath";

jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));

const step = (approvalOrder: number, name: string, state: TimeOffApprovalStepState) =>
  partialMock<TimeOffApprovalStepDTO>({
    approvalOrder, state, askedUserId: name, askedUserName: name, signed: state === "DONE",
    decidedBy: null, decidedByName: null, reassignedToUserId: null, reassignedToName: null, askedRoleName: null,
  });

const names = (steps: TimeOffApprovalStepDTO[]) => pathOf(steps).map((s) => s.askedUserName);

describe("the path of a request", () => {
  it("shows up to three approvers, each with where they stand", () => {
    render(<ApprovalPath steps={[step(1, "Peter Novak", "DONE"), step(2, "Anna Smith", "NOW"), step(3, "Peter Brown", "NOT_YET")]} />);
    expect(screen.getByText("Peter Novak").parentElement).toHaveTextContent("Approved");
    expect(screen.getByText("Anna Smith").parentElement).toHaveTextContent("Waiting");
    expect(screen.getByText("Peter Brown").parentElement).toHaveTextContent("Next");
  });

  it("of more than three keeps the last who approved, the one it waits for and the next", () => {
    expect(names([step(1, "A", "DONE"), step(2, "B", "DONE"), step(3, "C", "NOW"), step(4, "D", "NOT_YET"), step(5, "E", "NOT_YET")]))
      .toEqual(["B", "C", "D"]);
  });

  it("leaves out a step nobody needs", () => {
    expect(names([step(1, "A", "NOW"), step(2, "B", "SKIPPED")])).toEqual(["A"]);
  });
});
