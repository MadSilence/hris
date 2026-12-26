import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { assignedUsersAction } from "@/components/audience/assignment/actions/assignmentActions";
import { ForbiddenError } from "@/components/clients/exceptions";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { AssignedUser, AssignedUsersPage } from "@/models/assignedUser";

const PAGE_SIZE = 100;

/** The people of every record under one path. */
export const assignedUsersRootKey = (basePath: string) => ["assignedUsers", basePath] as const;

export const assignedUsersQueryKey = (basePath: string, id: string) =>
  [...assignedUsersRootKey(basePath), id] as const;

/** The code of a read the server refused for want of a right. */
const ACCESS_DENIED = "E00403";

/** An action answers with an envelope, so the refusal is made a `ForbiddenError` again for the lists that tell it apart. */
function unwrap(result: ActionResult<AssignedUsersPage>): AssignedUsersPage {
  if (result.status === ActionStatus.ERROR && result.code === ACCESS_DENIED) {
    throw new ForbiddenError(result.errorMessage ?? "");
  }
  return unwrapAction(result);
}

export const useAssignedUsers = (
  basePath: string,
  id: string,
  q: string,
  includeSubNodes = false,
) => {
  const query = useInfiniteQuery<AssignedUsersPage>({
    queryKey: [...assignedUsersQueryKey(basePath, id), q, includeSubNodes],
    // `q` is a debounced search box: keep the rows while the narrower answer arrives instead of emptying the roster.
    placeholderData: keepPreviousData,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await assignedUsersAction(basePath, id, {
          q: q || null,
          cursor: pageParam as string | null,
          limit: PAGE_SIZE,
          includeSubNodes,
        }),
      ),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(id),
  });

  const items: AssignedUser[] = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const limited = query.data?.pages[0]?.limited ?? false;

  return { ...query, items, total, limited };
};
