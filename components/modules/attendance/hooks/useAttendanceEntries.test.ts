import type { CapturedReactQueryOptions } from "@/test/types";
import { act, renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider, useMutation } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { amendAttendanceAction, logAttendanceAction } from "@/components/modules/attendance/actions";
import { useInvalidateAttendance } from "@/components/modules/attendance/hooks/useAttendanceQueries";
import { useAmendAttendance, useLogAttendance } from "@/components/modules/attendance/hooks/useAttendanceEntries";
import { ActionError } from "@/lib/errors/ActionError";

jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual<typeof import("@tanstack/react-query")>("@tanstack/react-query"),
  useMutation: jest.fn(),
}));

jest.mock("@/components/modules/attendance/actions", () => ({
  logAttendanceAction: jest.fn(),
  amendAttendanceAction: jest.fn(),
}));

jest.mock("@/components/modules/attendance/hooks/useAttendanceQueries", () => ({
  useInvalidateAttendance: jest.fn(),
}));

const input = {
  userId: "user-1",
  body: { dates: ["2026-09-21", "2026-09-22"], startTime: "09:00", endTime: "17:30", description: "Review" },
};

describe("attendance entry mutations", () => {
  let captured!: CapturedReactQueryOptions;
  const invalidate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useInvalidateAttendance as jest.Mock).mockReturnValue(invalidate);
    (useMutation as jest.Mock).mockImplementation((opts: CapturedReactQueryOptions) => {
      captured = opts;
      return { mutateAsync: opts.mutationFn };
    });
  });

  it("logs the span and invalidates what it changed", async () => {
    (logAttendanceAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: [] });

    renderHook(() => useLogAttendance());
    await act(async () => {
      await captured.mutationFn(input);
    });

    expect(logAttendanceAction).toHaveBeenCalledWith(input);
    captured.onSuccess();
    expect(invalidate).toHaveBeenCalled();
  });

  it("rejects with the envelope when the action refuses, and invalidates nothing", async () => {
    (logAttendanceAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "ATD00002",
      errorMessage: "This overlaps time already logged on 2026-09-22.",
    });

    renderHook(() => useLogAttendance());

    const failure = captured.mutationFn(input) as Promise<unknown>;
    await expect(failure).rejects.toBeInstanceOf(ActionError);
    await expect(failure).rejects.toMatchObject({ code: "ATD00002" });
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("reads the time again when somebody else changed it first", async () => {
    (amendAttendanceAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, code: "E00409", errorMessage: "Refused" });
    (useMutation as jest.Mock).mockImplementation(jest.requireActual<typeof import("@tanstack/react-query")>("@tanstack/react-query").useMutation);
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client }, children);

    const { result } = renderHook(() => useAmendAttendance(), { wrapper });
    await act(async () => {
      await expect(
        result.current.mutateAsync({
          userId: "user-1",
          entryId: "entry-1",
          body: { startTime: "09:00", endTime: "18:00", description: "", version: 0 },
        }),
      ).rejects.toMatchObject({ code: "E00409" });
    });

    expect(invalidate).toHaveBeenCalled();
  });
});
