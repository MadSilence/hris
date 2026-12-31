import * as React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { partialMock } from "@/test/types";
import { usePinnedReports } from "./usePinnedReports";

jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: jest.fn() }));
jest.mock("@/components/modules/userSettings/hooks", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useQuery } = require("@tanstack/react-query");
  return {
    USER_SETTINGS_QK: ["USER_SETTINGS"],
    useUserSettings: () => useQuery({ queryKey: ["USER_SETTINGS"], queryFn: () => new Promise(() => undefined) }),
  };
});
jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));

const SAVED = "0b7c3a9e-1d2f-4c5b-8a6e-9f0e1d2c3b4a";

const settingsWith = (reportPins: string[]) => partialMock<UserSettingsDTO>({ reportPins });

const setup = (pins: string[], userId = "u1") => {
  const client = new QueryClient();
  client.setQueryData(USER_SETTINGS_QK, settingsWith(pins));
  jest.mocked(useCurrentUser).mockReturnValue(partialMock<ReturnType<typeof useCurrentUser>>({ user: partialMock({ id: userId }) }));
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, ...renderHook(() => usePinnedReports(), { wrapper }) };
};

beforeEach(() => {
  jest.clearAllMocks();
  window.localStorage.clear();
  jest.mocked(updateUserSettingsAction).mockImplementation(async (body) => ({
    status: ActionStatus.SUCCESS,
    data: settingsWith(body.reportPins ?? []),
  }));
});

describe("pinned reports", () => {
  it("reads the pins from the person's settings and saves a new one there", async () => {
    const { result } = setup(["report.headcount"], "u-read");
    expect(result.current.pins).toEqual(["report.headcount"]);
    act(() => result.current.pin(SAVED));
    await waitFor(() => expect(result.current.isPinned(SAVED)).toBe(true));
    await waitFor(() => expect(updateUserSettingsAction).toHaveBeenCalledWith({ reportPins: ["report.headcount", SAVED] }));
  });

  it("puts the list back when the server refuses", async () => {
    jest.mocked(updateUserSettingsAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "no" });
    const { result } = setup(["report.headcount"], "u-refused");
    act(() => result.current.unpin("report.headcount"));
    await waitFor(() => expect(showActionError).toHaveBeenCalled());
    await waitFor(() => expect(result.current.pins).toEqual(["report.headcount"]));
  });

  it("carries this browser's old pins to the server once, then forgets them", async () => {
    window.localStorage.setItem("noddo.reports.pinned.u-old", JSON.stringify(["report.turnover", "report.a/ref", SAVED]));
    window.localStorage.setItem("noddo.reports.numbers.u-old", JSON.stringify(["HEADCOUNT"]));
    setup(["report.headcount"], "u-old");
    await waitFor(() =>
      expect(updateUserSettingsAction).toHaveBeenCalledWith({ reportPins: ["report.headcount", "report.turnover", SAVED] }),
    );
    await waitFor(() => expect(window.localStorage.getItem("noddo.reports.pinned.u-old")).toBeNull());
    expect(window.localStorage.getItem("noddo.reports.numbers.u-old")).toBeNull();
  });
});
