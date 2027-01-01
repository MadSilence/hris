import { render, screen } from "@testing-library/react";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { partialMock } from "@/test/types";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffMonth } from "./TimeOffMonth";

jest.mock("@/components/hooks/useCompanyToday", () => ({
  useCompanyToday: () => jest.requireActual("@/lib/date").dateToISO(new Date()),
}));

const month = (backOn?: string) =>
  render(
    <TimeOffMonth
      requests={[
        partialMock<TimeOffRequest>({
          id: "r1",
          policyId: "p1",
          startDate: "2026-10-26",
          endDate: "2026-12-04",
          requestedAmount: 30,
          status: TimeOffRequestStatus.Approved,
          backOn,
        }),
      ]}
      policyMap={new Map([["p1", partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave" })]])}
      holidays={new Map()}
      isNonWorking={() => false}
      awaitingIds={new Set()}
      onOpenRequest={jest.fn()}
    />,
  );

describe("TimeOffMonth — leave that runs out of the month", () => {
  beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 9, 15, 9, 0, 0) }));
  afterAll(() => jest.useRealTimers());

  it("says the day the server names as back", () => {
    month("2026-12-08");
    expect(screen.getAllByText(/back Tue,? 8 Dec/).length).toBeGreaterThan(0);
  });

  it("says its length when no day is named", () => {
    month();
    expect(screen.queryByText(/back/)).toBeNull();
    expect(screen.getAllByText(/30 days/).length).toBeGreaterThan(0);
  });
});
