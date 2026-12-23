import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { RoleRestoreImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";
import type { ArchiveConsequences } from "@/models/archive";

/** The `/api` path of what is being archived. */
export type ArchivableResource =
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

/** Who gets the role back with a restore, and what stays paused after it. */
export const useRestoreImpact = (resource: "roles", id: string | null) =>
  useImpact<RoleRestoreImpactDTO>("restore", resource, id, true);
