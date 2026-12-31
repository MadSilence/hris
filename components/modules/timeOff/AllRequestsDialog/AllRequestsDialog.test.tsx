import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PastLeaveDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { AllRequestsDialog } from "./AllRequestsDialog";

let past: PastLeaveDTO[] = [];
const get = jest.fn();
beforeEach(() => get.mockImplementation(async () => past));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get } }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-06-01" }));
jest.mock("@/components/modules/timeOff/lib/useCancelOwnRequest", () => ({ useCancelOwnRequest: () => jest.fn() }));
jest.mock("@/components/modules/timeOff", () => ({
  ANY: "ANY", CancelLeaveRequestDialog: () => null, RequestFilterMenu: () => null, useLeaveStatus: () => () => ({ tone: "neutral", label: "" }),
}));

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AllRequestsDialog userId="u2" requests={[]} policyMap={new Map()} firstName="Mia" open onOpenRequest={jest.fn()} onClose={jest.fn()} />
    </QueryClientProvider>,
  );

it("lists the leave brought from an old tool, and does not say there is none", async () => {
  past = [
    { id: "p1", kind: "Vacation", startDate: "2024-07-01", endDate: "2024-07-05", days: 5 },
    { id: "p2", kind: "Illness", startDate: "2023-02-01", endDate: "2023-02-02", days: null },
  ];
  show();
  expect(await screen.findByRole("region", { name: "Before noddo" })).toHaveTextContent(/Vacation.*5 days.*Illness/);
  expect(screen.queryByText("No time off requests yet")).not.toBeInTheDocument();
  expect(get).toHaveBeenCalledWith("/users/u2/past-leaves");
});

it("has no such part for somebody who brought none", async () => {
  past = [];
  show();
  expect(await screen.findByText("No time off requests yet")).toBeInTheDocument();
  expect(screen.queryByText("Before noddo")).not.toBeInTheDocument();
});

it("does not say there is none while past leave is read, nor when it could not be read", async () => {
  let fail: (error: Error) => void = () => undefined;
  get.mockImplementation(() => new Promise((_, reject) => { fail = reject; }));
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AllRequestsDialog userId="u2" requests={[]} policyMap={new Map()} firstName="Mia" open onOpenRequest={jest.fn()} onClose={jest.fn()} />
    </QueryClientProvider>,
  );
  expect(screen.queryByText("No time off requests yet")).not.toBeInTheDocument();
  fail(new Error("down"));
  expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
  expect(screen.queryByText("No time off requests yet")).not.toBeInTheDocument();
});
