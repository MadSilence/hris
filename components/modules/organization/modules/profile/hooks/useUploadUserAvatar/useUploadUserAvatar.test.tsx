import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { uploadUserAvatarAction } from "@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction";
import { useUploadUserAvatar } from "./useUploadUserAvatar";

jest.mock("@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction", () => ({
  uploadUserAvatarAction: jest.fn(),
}));

const payload = { userId: "user-1", file: new File(["avatar"], "avatar.png", { type: "image/png" }) };

const draw = () => {
  const client = new QueryClient();
  client.setQueryData(["PEOPLE"], []);
  const { result } = renderHook(() => useUploadUserAvatar(), {
    wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  return { result, stale: () => client.getQueryState(["PEOPLE"])?.isInvalidated };
};

describe("useUploadUserAvatar", () => {
  it("fails with the server's words when the photo is refused, and re-reads nothing", async () => {
    jest.mocked(uploadUserAvatarAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "The file is too large." });
    const { result, stale } = draw();

    await act(async () => {
      await expect(result.current.mutateAsync(payload)).rejects.toThrow("The file is too large.");
    });
    expect(stale()).toBe(false);
  });

  it("re-reads what shows the photo once it is saved", async () => {
    jest.mocked(uploadUserAvatarAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { result, stale } = draw();

    await act(async () => {
      await result.current.mutateAsync(payload);
    });
    expect(uploadUserAvatarAction).toHaveBeenCalledWith(payload);
    expect(stale()).toBe(true);
  });
});
