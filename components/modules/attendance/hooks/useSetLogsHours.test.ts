import type { CapturedReactQueryOptions } from "@/test/types";
import { renderHook } from "@testing-library/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mutate } from "swr";
import { useSetLogsHours } from "@/components/modules/attendance/hooks/useSetLogsHours";

jest.mock("@tanstack/react-query", () => ({
  useMutation: jest.fn(),
  useQueryClient: jest.fn(),
}));

jest.mock("swr", () => ({ mutate: jest.fn() }));

jest.mock("@/components/modules/attendance/actions", () => ({
  setLogsHoursAction: jest.fn(),
}));

describe("useSetLogsHours", () => {
  let captured!: CapturedReactQueryOptions;
  const invalidateQueries = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue({ invalidateQueries });
    (useMutation as jest.Mock).mockImplementation((opts: CapturedReactQueryOptions) => {
      captured = opts;
      return {};
    });
  });

  it("reads the person again before the attendance reads, which would be refused once they stop logging", async () => {
    let personRead!: () => void;
    (mutate as jest.Mock).mockReturnValue(new Promise<void>((resolve) => { personRead = resolve; }));
    renderHook(() => useSetLogsHours());

    const done = captured.onSuccess?.(null, { userId: "u1", logsHours: false });
    await Promise.resolve();
    expect(mutate).toHaveBeenCalledWith("/api/users/u1");
    expect(invalidateQueries).not.toHaveBeenCalled();

    personRead();
    await done;
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["ATTENDANCE"] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["SALARY"] });
  });
});
