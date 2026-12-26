import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ForbiddenError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useAssignedUsers } from "./useAssignedUsers";

const mockRead = jest.fn();
jest.mock("@/components/audience/assignment/actions/assignmentActions", () => ({ assignedUsersAction: () => mockRead() }));

const read = (answer: unknown) => {
  mockRead.mockResolvedValue(answer);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useAssignedUsers("/departments", "d", ""), { wrapper }).result;
};

it("tells a refused list from one that failed to load", async () => {
  const refused = read({ status: ActionStatus.ERROR, code: "E00403", errorMessage: "No access" });
  await waitFor(() => expect(refused.current.error).toBeInstanceOf(ForbiddenError));
  const failed = read({ status: ActionStatus.ERROR, code: "E00500", errorMessage: "Broken" });
  await waitFor(() => expect(failed.current.error).toBeTruthy());
  expect(failed.current.error).not.toBeInstanceOf(ForbiddenError);
});
