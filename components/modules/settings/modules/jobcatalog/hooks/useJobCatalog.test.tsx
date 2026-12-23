import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useActivateJobRole, useArchiveJobRole, useJobRole } from "./useJobCatalog";

const mockGet = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockGet(path) } }));
const mockDone = jest.fn();
jest.mock("@/components/modules/settings/modules/jobcatalog/actions/jobCatalogActions", () => ({
  archiveJobRoleAction: () => mockDone(),
  activateJobRoleAction: () => mockDone(),
}));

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
