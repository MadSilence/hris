import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useMoveDepartment } from "./useMoveDepartment";
import { UNIT_LIST } from "@/components/modules/settings/shared/unitLifecycle";

const mockAnswer = jest.fn();
jest.mock("@/components/modules/settings/modules/departments/actions/moveDepartmentAction", () => ({ moveDepartmentAction: () => mockAnswer() }));

it("reads the tree again after a refusal: somebody else may have changed it", async () => {
  mockAnswer.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "It is gone." });
  const client = new QueryClient();
  const read = jest.fn().mockResolvedValueOnce([]).mockResolvedValue([]);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => {
    useQuery({ queryKey: [UNIT_LIST.departments, "list"], queryFn: read });
    return useMoveDepartment();
  }, { wrapper });
  await act(async () => undefined);
  await act(async () => { await result.current.mutateAsync({ id: "a", parentId: "b" }).catch(() => undefined); });
  expect(read).toHaveBeenCalledTimes(2);
});
