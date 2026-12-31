import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { setInactiveAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { useSetInactive } from "./useSetInactive";

const refreshPerson = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: jest.fn() }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({
  setInactiveAction: jest.fn(),
}));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  useRefreshPerson: () => refreshPerson,
}));

const action = jest.mocked(setInactiveAction);

describe("useSetInactive", () => {
  beforeEach(() => {
    action.mockReset();
    refreshPerson.mockReset();
  });

  it("sets them inactive and reads the person again", async () => {
    action.mockResolvedValueOnce({ status: ActionStatus.SUCCESS });
    const { result } = renderHook(() => useSetInactive("u1", "Ann"));

    let done = false;
    await act(async () => { done = await result.current.setInactive(); });

    expect(done).toBe(true);
    expect(refreshPerson).toHaveBeenCalledWith("u1");
  });

  it("keeps a refusal for the window that asked", async () => {
    action.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "The last owner stays." });
    const { result } = renderHook(() => useSetInactive("u1", "Ann"));

    let done = true;
    await act(async () => { done = await result.current.setInactive(); });

    expect(done).toBe(false);
    expect(result.current.error).toBe("The last owner stays.");
    expect(refreshPerson).not.toHaveBeenCalled();
  });
});
