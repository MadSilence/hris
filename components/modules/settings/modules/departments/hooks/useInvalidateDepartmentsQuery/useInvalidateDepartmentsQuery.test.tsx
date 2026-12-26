import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { DEPARTMENTS_QUERY_KEY } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";
import { useInvalidateDepartmentsQuery } from "./useInvalidateDepartmentsQuery";

it.each([
  ["the list", [DEPARTMENTS_QUERY_KEY, "list"]],
  ["a picker's list", [REFERENCE_OPTIONS_QK, "departments"]],
])("settles only when %s on screen has been read again", async (_what, queryKey) => {
  const client = new QueryClient();
  let answer: (rows: string[]) => void = () => {};
  const read = jest.fn()
    .mockResolvedValueOnce(["old"])
    .mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => {
    useQuery({ queryKey, queryFn: read });
    return useInvalidateDepartmentsQuery();
  }, { wrapper });
  await act(async () => undefined);
  const settled = jest.fn();

  await act(async () => { void result.current().then(settled); });
  expect(read).toHaveBeenCalledTimes(2);
  expect(settled).not.toHaveBeenCalled();

  await act(async () => answer(["new"]));
  expect(settled).toHaveBeenCalled();
  expect(client.getQueryData(queryKey)).toEqual(["new"]);
});
