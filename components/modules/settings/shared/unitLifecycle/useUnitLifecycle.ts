import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { useInvalidateHolidays } from "@/components/modules/publicHolidays/data";
import { jobCatalogQueryKeys } from "@/components/modules/settings/modules/jobcatalog/jobCatalogQueryKeys";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { UnitRestoreImpact } from "@/models/archive";
import type { CompanyUnitKind, PlacementKind, RestoreUnitInput } from "@/models/placement";
import { useRefreshUnits } from "./unitLists";
import { UNIT_LIST } from "@/lib/queryKeys/units";
import { archiveUnitAction, deleteUnitAction, restoreUnitAction } from "./unitLifecycleActions";

type Saving<TInput, TResult> = {
  send: (input: TInput) => Promise<ActionResult<TResult>>;
  /** Reads the lists again after a refusal too: it can mean somebody else changed them first. */
  rereadOnRefusal?: boolean;
};

/** A change of one unit of the kind: a refusal is a rejected mutation, and the open lists are read again. */
export const useUnitMutation = <TInput, TResult>(kind: CompanyUnitKind, { send, rereadOnRefusal }: Saving<TInput, TResult>) => {
  const refresh = useRefreshUnits(kind);
  return useMutation({
    mutationFn: async (input: TInput) => unwrapAction(await send(input)),
    onSuccess: () => refresh(),
    onError: rereadOnRefusal ? () => refresh() : undefined,
  });
};

const isInCatalogue = (kind: PlacementKind) => kind === "job-roles" || kind === "job-family";

export const useArchiveUnit = (kind: PlacementKind) => {
  const client = useQueryClient();
  const refresh = useRefreshUnits(kind);
  const refreshHolidays = useInvalidateHolidays();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => unwrapAction(await archiveUnitAction(kind, id)),
    onSuccess: () => Promise.all([
      refresh(),
      // A unit that goes takes its line out of who gets which holidays, and its people may have another calendar.
      isInCatalogue(kind) ? client.invalidateQueries({ queryKey: jobCatalogQueryKeys.roles }) : refreshHolidays(),
    ]),
    onError: isInCatalogue(kind) ? () => refresh() : undefined,
  });
};

export const useDeleteUnit = (kind: PlacementKind) => {
  const client = useQueryClient();
  const refresh = useRefreshUnits(kind);
  const refreshHolidays = useInvalidateHolidays();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => unwrapAction(await deleteUnitAction(kind, id)),
    onSuccess: () => {
      if (isInCatalogue(kind)) {
        // The page of a deleted job is still open and must not ask for it again.
        client.removeQueries({ queryKey: jobCatalogQueryKeys.roles, type: "inactive" });
        return refresh();
      }
      // The unit's own page still stands on the list: read again before it leaves, it would say the unit is not found.
      void refresh("none");
      void refreshHolidays();
    },
    onError: isInCatalogue(kind) ? () => refresh() : undefined,
  });
};

export const useRestoreUnit = (kind: CompanyUnitKind) =>
  useUnitMutation(kind, { send: (input: RestoreUnitInput) => restoreUnitAction(kind, input) });

/**
 * What could come back with a department or a team. Asked once Unarchive is pressed and always fresh, so nothing is kept
 * in the cache: the reader decides on what is true now.
 */
export const useUnitRestoreImpact = (kind: "departments" | "teams", id: string) =>
  useQuery({
    queryKey: [UNIT_LIST[kind], "restore-impact", id],
    queryFn: () => internalApiClient.get<UnitRestoreImpact>(`/${kind}/${id}/restore-impact`),
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });
