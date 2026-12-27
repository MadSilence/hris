import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { deleteUserAvatarAction } from "@/components/modules/organization/modules/profile/actions/deleteUserAvatarAction";
import { useDeleteUserAvatar } from "./useDeleteUserAvatar";

jest.mock("@/components/modules/organization/modules/profile/actions/deleteUserAvatarAction", () => ({
  deleteUserAvatarAction: jest.fn(),
}));

/** The photo is drawn by lists that know nothing of the profile, so none of them may keep the old one. */
const screens = [["users", "user-1"], ["people-table"], ["departments", "tree"], ["home", "whos-out"]];

const removing = () => {
  const client = new QueryClient();
  screens.forEach((key) => client.setQueryData(key, {}));
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useDeleteUserAvatar(), { wrapper });
  return { result, reread: () => screens.filter((key) => client.getQueryState(key)?.isInvalidated) };
};

describe("removing a person's photo", () => {
  it("has every screen that may show it read again", async () => {
    (deleteUserAvatarAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { result, reread } = removing();
    await act(async () => { await result.current.mutateAsync({ userId: "user-1" }); });
    expect(deleteUserAvatarAction).toHaveBeenCalledWith({ userId: "user-1" });
    expect(reread()).toEqual(screens);
  });

  it("is a rejected mutation when refused, and nothing is read again", async () => {
    (deleteUserAvatarAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No", code: "X1" });
    const { result, reread } = removing();
    await act(async () => {
      await expect(result.current.mutateAsync({ userId: "user-1" })).rejects.toMatchObject({ code: "X1" });
    });
    expect(reread()).toEqual([]);
  });
});
