import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { RoleRestoreImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";
import type { ArchiveConsequences } from "@/models/archive";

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

/** What archiving cancels. Asked only while the dialog is open, and fresh. */
export const useArchiveImpact = (resource: "roles", id: string | null, enabled = true) =>
  useImpact<ArchiveConsequences>("archive", resource, id, enabled);

/** Who gets the role back with a restore, and what stays paused after it. */
export const useRestoreImpact = (resource: "roles", id: string | null) =>
  useImpact<RoleRestoreImpactDTO>("restore", resource, id, true);
