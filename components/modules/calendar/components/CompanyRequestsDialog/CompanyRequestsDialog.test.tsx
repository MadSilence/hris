import { fireEvent, render, screen } from "@testing-library/react";
import { CompanyRequestsDialog } from "@/components/modules/calendar/components/CompanyRequestsDialog";
import { useCompanyTimeOffRequests } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCompanyTimeOffRequests";

jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCompanyTimeOffRequests", () => ({
  useCompanyTimeOffRequests: jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [{ id: "p1", name: "Vacation", color: "ocean", unit: "DAYS", countingMode: "WORKING_DAYS" }] }),
}));
jest.mock("@/components/modules/organization/modules/profile/hooks/useDebouncedValue", () => ({
  useDebouncedValue: (value: string) => value,
}));
jest.mock("@/components/modules/timeOff", () => ({
  ...jest.requireActual("@/components/modules/timeOff/RequestFilterMenu"),
  useLeaveStatus: () => (s: string) => ({ tone: "approved", label: s }),
}));

const line = (id: string, policyId: string, firstName: string) => ({
  request: {
    id, policyId, status: "APPROVED", startDate: "2026-06-01", endDate: "2026-06-03", startPart: "FULL", endPart: "FULL",
    requestedAmount: 3, countingMode: "WORKING_DAYS", unit: "DAYS",
  },
  person: { id: `u-${id}`, firstName, lastName: "Kowalska", preferredName: null, avatarUrl: null },
});

const answer = (over: object) =>
  (useCompanyTimeOffRequests as jest.Mock).mockReturnValue({
    data: { pages: [{ rows: [line("r1", "p1", "Lena"), line("r2", "hidden", "Marta")], hasMore: true }] },
    isPending: false, isError: false, refetch: jest.fn(), hasNextPage: true, isFetchingNextPage: false, fetchNextPage: jest.fn(),
    ...over,
  });

describe("CompanyRequestsDialog", () => {
  it("names each person and policy, keeps a policy the reader may not see plain, and opens a request", () => {
    const fetchNextPage = jest.fn();
    answer({ fetchNextPage });
    const onOpenRequest = jest.fn();
    render(<CompanyRequestsDialog open onOpenRequest={onOpenRequest} onClose={jest.fn()} />);
    expect(screen.getByText("Lena Kowalska").closest("button")).toHaveTextContent("Vacation");
    expect(screen.getByText("Marta Kowalska").closest("button")).toHaveTextContent("Time off");
    fireEvent.click(screen.getByText("Marta Kowalska"));
    expect(onOpenRequest).toHaveBeenCalledWith("r2");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(fetchNextPage).toHaveBeenCalled();
  });

  it("opens on what waits on one policy", () => {
    answer({});
    render(<CompanyRequestsDialog open waitingOn="p1" onOpenRequest={jest.fn()} onClose={jest.fn()} />);
    expect(useCompanyTimeOffRequests).toHaveBeenLastCalledWith({ q: "", policyId: "p1", status: "PENDING" });
  });

  it("lists only the requests below the limit when it was opened on them", () => {
    answer({});
    render(<CompanyRequestsDialog open waitingOn="p1" belowLimit onOpenRequest={jest.fn()} onClose={jest.fn()} />);
    expect(useCompanyTimeOffRequests).toHaveBeenLastCalledWith({ q: "", policyId: "p1", status: "PENDING", belowLimit: true });
    expect(screen.getByText("Only requests that go below the policy’s limit")).toBeInTheDocument();
  });

  it("asks the server for the typed name", () => {
    answer({ data: { pages: [{ rows: [], hasMore: false }] }, hasNextPage: false });
    render(<CompanyRequestsDialog open onOpenRequest={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByText("No time off requests yet")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "lena " } });
    expect(useCompanyTimeOffRequests).toHaveBeenLastCalledWith({ q: "lena", policyId: null, status: null });
    expect(screen.getByText("No requests match these filters")).toBeInTheDocument();
  });
});
