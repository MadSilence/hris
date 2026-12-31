import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { WhosOut, WhosOutPerson } from "@/models/home";
import { useOnLeaveNote } from "./useOnLeaveNote";

const get = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get } }) }));
let canSeeCalendar = true;
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => canSeeCalendar }));

const row = (userId: string, status: string, lastDay: string | null): WhosOutPerson => ({
  userId, firstName: null, lastName: null, avatarUrl: null, startDate: "2026-12-21", endDate: "2026-12-21", status, lastDay,
});
const answer: WhosOut = {
  range: "TODAY", audience: "EVERYONE", from: "2026-12-21", to: "2026-12-21", week: [], hasTeam: true, more: 0,
  people: [row("ann", "APPROVED", "2027-01-04"), row("bob", "PENDING", "2026-12-23"), row("cid", "APPROVED", null)],
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

beforeEach(() => {
  get.mockReset().mockResolvedValue(answer);
  canSeeCalendar = true;
});

describe("useOnLeaveNote", () => {
  it("says until when for decided leave, nothing for a request still waiting or somebody at work", async () => {
    const { result } = renderHook(() => useOnLeaveNote(), { wrapper });
    await waitFor(() => expect(result.current("ann")).toBe("· on leave until 4 Jan"));
    expect(get).toHaveBeenCalledWith("/home/whos-out?range=TODAY&audience=EVERYONE");
    expect(result.current("bob")).toBeNull();
    expect(result.current("cid")).toBe("· on leave");
    expect(result.current("dan")).toBeNull();
  });

  it("asks nothing of a reader who may not see the calendar", () => {
    canSeeCalendar = false;
    const { result } = renderHook(() => useOnLeaveNote(), { wrapper });
    expect(get).not.toHaveBeenCalled();
    expect(result.current("ann")).toBeNull();
  });
});
