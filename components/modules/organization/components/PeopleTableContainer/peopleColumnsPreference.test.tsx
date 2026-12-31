import * as React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { partialMock } from "@/test/types";
import { arrangeColumns, usePeopleColumnsPreference } from "./peopleColumnsPreference";

jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("@/components/modules/userSettings/hooks", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useQuery } = require("@tanstack/react-query");
  return {
    USER_SETTINGS_QK: ["USER_SETTINGS"],
    useUserSettings: () => useQuery({ queryKey: ["USER_SETTINGS"], queryFn: () => new Promise(() => undefined) }),
  };
});
jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));

const NAME = "sys:first_name";

const setup = (peopleColumns?: string[]) => {
  const client = new QueryClient();
  if (peopleColumns) client.setQueryData(USER_SETTINGS_QK, partialMock<UserSettingsDTO>({ peopleColumns }));
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, ...renderHook(() => usePeopleColumnsPreference(NAME), { wrapper }) };
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(updateUserSettingsAction).mockImplementation(async (body) => ({
    status: ActionStatus.SUCCESS,
    data: partialMock<UserSettingsDTO>({ peopleColumns: body.peopleColumns ?? [] }),
  }));
});

describe("the People table's columns in the person's settings", () => {
  it("is nothing until the person arranges them", () => {
    expect(setup().result.current.savedShown).toBeNull();
    expect(setup([]).result.current.savedShown).toBeNull();
  });

  it("reads the arrangement with Name first", () => {
    expect(setup(["sys:team", NAME, "sys:email"]).result.current.savedShown).toEqual([NAME, "sys:team", "sys:email"]);
  });

  it("shows a new arrangement at once and saves it in the settings", async () => {
    const { result } = setup([NAME, "sys:team"]);
    act(() => void result.current.save([NAME, "sys:email"]));
    await waitFor(() => expect(result.current.savedShown).toEqual([NAME, "sys:email"]));
    expect(updateUserSettingsAction).toHaveBeenCalledWith({ peopleColumns: [NAME, "sys:email"] });
  });

  it("puts the old arrangement back when the server refuses", async () => {
    jest.mocked(updateUserSettingsAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "no" });
    const { result } = setup([NAME, "sys:team"]);
    await act(() => result.current.save([NAME, "sys:email"]));
    expect(showActionError).toHaveBeenCalled();
    expect(result.current.savedShown).toEqual([NAME, "sys:team"]);
  });
});

describe("arrangeColumns", () => {
  it("puts the shown ones first in their order, the rest after unchecked, and skips one no longer offered", () => {
    const columns = ["a", "b", "c", "d"].map((id) => ({ id, checked: id === "a" }));
    expect(arrangeColumns(columns, ["c", "gone", "a"])).toEqual([
      { id: "c", checked: true },
      { id: "a", checked: true },
      { id: "b", checked: false },
      { id: "d", checked: false },
    ]);
  });
});
