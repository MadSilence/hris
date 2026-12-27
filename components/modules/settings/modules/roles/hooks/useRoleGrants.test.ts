import { errorCodes } from "@/lib/errors/codes";
import type { CapturedReactQueryOptions } from "@/test/types";
import { renderHook } from "@testing-library/react";
import { useMutation } from "@tanstack/react-query";
import { registerStepUpDialog } from "@/components/modules/mfa/stepUp";
import { useRoleFieldAccess } from "./useRoleFieldAccess";

const put = jest.fn();
jest.mock("@tanstack/react-query", () => ({
  useMutation: jest.fn(),
  useQuery: () => ({}),
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: jest.fn(), put } }),
}));
jest.mock("@/components/auth/useAccess", () => ({ useInvalidateAccessQuery: () => jest.fn() }));

/* A sensitive field asks "confirm it is you" on save: the grid asks and saves again, not shows an error. */
describe("useRoleFieldAccess save", () => {
  let captured!: CapturedReactQueryOptions;

  beforeEach(() => {
    put.mockReset();
    (useMutation as jest.Mock).mockImplementation((opts: CapturedReactQueryOptions) => {
      captured = opts;
      return {};
    });
  });
  afterEach(() => registerStepUpDialog(null));

  it("asks once and saves again when the server wants confirmation", async () => {
    put.mockRejectedValueOnce(Object.assign(new Error("confirm"), { code: errorCodes.auth.STEP_UP_REQUIRED })).mockResolvedValueOnce(undefined);
    const ask = jest.fn((resolve: (proved: boolean) => void) => resolve(true));
    registerStepUpDialog(ask);

    renderHook(() => useRoleFieldAccess("r1"));
    await captured.mutationFn({ fields: [], version: 1 });

    expect(ask).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledTimes(2);
    expect(put).toHaveBeenLastCalledWith("/roles/r1/field-access", { fields: [], version: 1 });
  });
});
