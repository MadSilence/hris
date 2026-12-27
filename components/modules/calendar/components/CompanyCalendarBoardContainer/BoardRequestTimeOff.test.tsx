import { render, screen } from "@testing-library/react";
import { ForbiddenError } from "@/components/clients/exceptions";
import { partialMock } from "@/test/types";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { RequestTimeOffModal } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal";
import { BoardRequestTimeOff } from "@/components/modules/calendar/components/CompanyCalendarBoardContainer/BoardRequestTimeOff";

jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: jest.fn(),
}));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useEmployeeTimeOffBalancesByUser: jest.fn() }),
);
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [] }),
}));
jest.mock("@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal", () => ({
  RequestTimeOffModal: jest.fn(() => null),
}));

const modal = RequestTimeOffModal as unknown as jest.Mock;
const request = { userId: "jack", name: "Jack White", start: "2026-11-11", end: "2026-11-13" };

/** Leave filed on a colleague's row must say whose it is. */
describe("BoardRequestTimeOff — whose request", () => {
  beforeEach(() => {
    modal.mockClear();
    jest.mocked(useEmployeeTimeOffBalancesByUser).mockReturnValue(
      partialMock<ReturnType<typeof useEmployeeTimeOffBalancesByUser>>({
        data: [partialMock({ policyId: "p1" })],
        isLoading: false,
        isError: false,
      }),
    );
  });

  it("names the colleague on someone else's row", () => {
    jest.mocked(useCurrentUser).mockReturnValue(partialMock({ userId: "hr" }));
    render(<BoardRequestTimeOff request={request} onClose={jest.fn()} />);
    expect(modal.mock.calls[0][0]).toMatchObject({ userId: "jack", forName: "Jack White" });
  });

  it("names nobody on one's own row", () => {
    jest.mocked(useCurrentUser).mockReturnValue(partialMock({ userId: "jack" }));
    render(<BoardRequestTimeOff request={request} onClose={jest.fn()} />);
    expect(modal.mock.calls[0][0].forName).toBeUndefined();
  });
});

/** A refusal is not a failed load: it says why and offers no retry, which would only be refused again. */
describe("BoardRequestTimeOff — refused", () => {
  it("names the refusal and offers no retry", () => {
    jest.mocked(useCurrentUser).mockReturnValue(partialMock({ userId: "hr" }));
    jest.mocked(useEmployeeTimeOffBalancesByUser).mockReturnValue(
      partialMock<ReturnType<typeof useEmployeeTimeOffBalancesByUser>>({
        data: undefined,
        isLoading: false,
        isError: true,
        error: new ForbiddenError("no"),
        refetch: jest.fn(),
      }),
    );
    render(<BoardRequestTimeOff request={request} onClose={jest.fn()} />);
    expect(screen.getByText("You cannot see Jack White's time off, so you cannot request it for them.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again|retry/i })).toBeNull();
  });
});
