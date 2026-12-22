import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { ArchiveConsequences, RestoreConsequences, UnitArchiveConsequences } from "@/models/archive";

export type ArchivableUnit = "departments" | "teams";

/** The `/api` path of what is being archived. */
export type ArchivableResource =
  | "offices"
  | "legal-entities"
  | "job-roles"
  | "job-family"
  | "public-holiday/calendars"
  | "roles"
  | "forms"
  | "reviews/forms"
  | "lifecycle/templates";

const useImpact = <T,>(kind: "archive" | "restore", resource: string, id: string | null, enabled: boolean) =>
  useQuery({
    queryKey: ["ARCHIVE_IMPACT", kind, resource, id],
    queryFn: () => internalApiClient.get<T>(`/${resource}/${id}/${kind}-impact`),
    enabled: enabled && Boolean(id),
    staleTime: 0,
    // Nothing is kept: the reader decides on this list, and the last dialog's would show first.
    gcTime: 0,
    retry: 1,
    refetchOnWindowFocus: false,
  });

/** What archiving pauses and cancels. Asked only while the dialog is open, and fresh. */
export const useArchiveImpact = (resource: ArchivableResource, id: string | null, enabled = true) =>
  useImpact<ArchiveConsequences>("archive", resource, id, enabled);

/** The same for a department or a team, with its whole branch beside it. */
export const useUnitArchiveImpact = (resource: ArchivableUnit, id: string | null, enabled = true) =>
  useImpact<UnitArchiveConsequences>("archive", resource, id, enabled);

/** What stays paused after a restore, for a dialog that asks either way. */
export const useRestoreImpact = (resource: "roles" | "public-holiday/calendars", id: string | null) =>
  useImpact<RestoreConsequences>("restore", resource, id, true);
