import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { DEPARTMENTS_QUERY_KEY } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";
import { useDeleteDepartment } from "./useDeleteDepartment";

const mockAnswer = jest.fn();
jest.mock("@/components/modules/settings/modules/departments/actions/deleteDepartmentAction/deleteDepartmentAction", () => ({ deleteDepartmentAction: () => mockAnswer() }));

it("lets the page leave before the list is read again without what was deleted", async () => {
  mockAnswer.mockResolvedValue({ status: ActionStatus.SUCCESS });
  const client = new QueryClient();
  const read = jest.fn().mockResolvedValueOnce([]).mockReturnValue(new Promise(() => {}));
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => {
    useQuery({ queryKey: [DEPARTMENTS_QUERY_KEY, "list"], queryFn: read });
    return useDeleteDepartment();
  }, { wrapper });
  await act(async () => undefined);
  const done = jest.fn();
  await act(async () => { void result.current.mutateAsync({ id: "a" }).then(done); });
  expect(read).toHaveBeenCalledTimes(2);
  expect(done).toHaveBeenCalled();
});
