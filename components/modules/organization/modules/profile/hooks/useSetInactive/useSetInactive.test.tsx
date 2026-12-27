import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { errorCodes } from "@/lib/errors/codes";
import { registerStepUpDialog } from "@/components/modules/mfa/stepUp";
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

  it("asks to confirm it is you, then sets them inactive", async () => {
    action
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, code: errorCodes.auth.STEP_UP_REQUIRED, errorMessage: "Confirm it is you." })
      .mockResolvedValueOnce({ status: ActionStatus.SUCCESS });
    const ask = jest.fn((answer: (proved: boolean) => void) => answer(true));
    registerStepUpDialog(ask);
    const { result } = renderHook(() => useSetInactive("u1", "Ann"));

    let done = false;
    await act(async () => { done = await result.current.setInactive(); });

    expect(ask).toHaveBeenCalledTimes(1);
    expect(action).toHaveBeenCalledTimes(2);
    expect(done).toBe(true);
    expect(refreshPerson).toHaveBeenCalledWith("u1");
    registerStepUpDialog(null);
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
