import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useArchiveUnit, useDeleteUnit } from "@/components/modules/settings/shared/unitLifecycle";
import { useActivateJobRole, useJobLevelLadder, useJobRole, useSaveJobLevels } from "./useJobCatalog";

const mockGet = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockGet(path) } }));
const mockDone = jest.fn();
jest.mock("@/components/modules/settings/modules/jobcatalog/actions/jobCatalogActions", () => ({
  activateJobRoleAction: () => mockDone(),
  saveJobLevelsAction: () => mockDone(),
}));

jest.mock("@/components/modules/settings/shared/unitLifecycle/unitLifecycleActions", () => ({ archiveUnitAction: () => mockDone(), deleteUnitAction: () => mockDone() }));
const useArchiveJobRole = (id: string) => {
  const archive = useArchiveUnit("job-roles");
  return { mutateAsync: () => archive.mutateAsync({ id }) };
};

describe("a role's page after an archive", () => {
  it.each([["archive", useArchiveJobRole], ["unarchive", useActivateJobRole]])(
    "is read again after %s when it is open under another of the role's positions",
    async (_, useIt) => {
      jest.clearAllMocks();
      mockGet.mockResolvedValue({ id: "junior" });
      mockDone.mockResolvedValue({ status: ActionStatus.SUCCESS });
      const client = new QueryClient();
      const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
      const { result } = renderHook(() => ({ page: useJobRole("mid"), end: useIt("junior") }), { wrapper });
      await waitFor(() => expect(result.current.page.isSuccess).toBe(true));
      await act(() => result.current.end.mutateAsync());
      expect(mockGet.mock.calls.filter(([path]) => path === "/job-roles/mid")).toHaveLength(2);
    },
  );
});

it("reads the ladder again when a save is refused, so the next try has the current version", async () => {
  jest.clearAllMocks();
  mockGet.mockResolvedValue({ levels: [], unused: false, version: 1 });
  mockDone.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Changed meanwhile" });
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => ({ ladder: useJobLevelLadder(), save: useSaveJobLevels() }), { wrapper });
  await waitFor(() => expect(result.current.ladder.isSuccess).toBe(true));
  await act(() => result.current.save.mutateAsync({} as never).catch(() => {}));
  await waitFor(() => expect(mockGet.mock.calls.filter(([path]) => path === "/job-levels/ladder")).toHaveLength(2));
});

it("does not ask for a deleted role again while its page is still open", async () => {
  jest.clearAllMocks();
  mockGet.mockResolvedValue({ id: "mid" });
  mockDone.mockResolvedValue({ status: ActionStatus.SUCCESS });
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => ({ page: useJobRole("mid"), end: useDeleteUnit("job-roles") }), { wrapper });
  await waitFor(() => expect(result.current.page.isSuccess).toBe(true));
  await act(() => result.current.end.mutateAsync({ id: "mid" }));
  expect(mockGet).toHaveBeenCalledTimes(1);
});
