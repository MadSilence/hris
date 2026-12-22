import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { AssignmentRulesDeleteImpact } from "@/models/assignment/AssignmentRulesDeleteImpact";

export type AssignmentRulesImpactPath = "teams" | "departments" | "job-roles" | "job-family" | "time-off/policies";

/** What deleting the object takes from the assignment engine. Asked only while the dialog is open, and fresh. */
export const useAssignmentRulesImpact = (resourcePath: AssignmentRulesImpactPath, id: string | null, enabled: boolean) =>
  useQuery({
    queryKey: ["ASSIGNMENT_RULES_DELETE_IMPACT", resourcePath, id],
    queryFn: () => internalApiClient.get<AssignmentRulesDeleteImpact>(`/${resourcePath}/${id}/delete-impact`),
    enabled: enabled && Boolean(id),
    staleTime: 0,
    retry: 1,
  });
