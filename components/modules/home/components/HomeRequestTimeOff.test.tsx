import { fireEvent, render, screen } from "@testing-library/react";
import { ServerError } from "@/components/clients/exceptions";
import { HomeRequestTimeOffProvider, useRequestTimeOff } from "./HomeRequestTimeOff";

type Read = { data?: unknown[]; isError: boolean; error: unknown; refetch: jest.Mock };
const read = (over: Partial<Read> = {}): Read => ({ data: [], isError: false, error: null, refetch: jest.fn(), ...over });
let balances = read();
let policies = read();

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useEmployeeTimeOffBalancesByUser: () => balances }),
);
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => policies,
}));
jest.mock("@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal", () => ({
  RequestTimeOffModal: () => <div>request form</div>,
}));

const Opener = () => {
  const open = useRequestTimeOff();
  return open ? <button type="button" onClick={open}>Request</button> : <p>nothing to request</p>;
};
const renderHome = () => render(<HomeRequestTimeOffProvider><Opener /></HomeRequestTimeOffProvider>);

describe("Request time off on Home", () => {
  it("keeps the button when the balances did not load, says so in the window, and reads them again", () => {
    balances = read({ data: undefined, isError: true, error: new ServerError("Boom", { status: 500 }) });
    policies = read();
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "Request" }));

    expect(screen.getByRole("dialog", { name: "Request time off" })).toBeInTheDocument();
    expect(screen.queryByText("request form")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(balances.refetch).toHaveBeenCalled();
    expect(policies.refetch).not.toHaveBeenCalled();
  });

  it("offers nothing to somebody with no balance", () => {
    balances = read();
    policies = read();
    renderHome();
    expect(screen.getByText("nothing to request")).toBeInTheDocument();
  });
});
