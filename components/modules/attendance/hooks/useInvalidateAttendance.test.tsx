import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useInvalidateAttendance } from "./useAttendanceQueries";

it("reads the pay counted from the hours again, with the hours", async () => {
  const client = new QueryClient();
  const salary = ["SALARY", "PERSON", "kate", "OVERVIEW"];
  const log = ["ATTENDANCE", "LOG", "kate"];
  const other = ["TASKS"];
  for (const key of [salary, log, other]) client.setQueryData(key, {});
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useInvalidateAttendance(), { wrapper });
  await act(async () => {
    await result.current();
  });
  expect([salary, log, other].map((key) => client.getQueryState(key)?.isInvalidated)).toEqual([true, true, false]);
});
