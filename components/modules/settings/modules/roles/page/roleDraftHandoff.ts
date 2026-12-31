import type { RoleDraft } from "@/api/modules/operations/propose/draftRole";
import { draftHandoff } from "@/lib/draftHandoff";

const handoff = draftHandoff<RoleDraft>("noddo.role.draft.", (value): value is RoleDraft => {
  const { name, permissions } = (value ?? {}) as Partial<RoleDraft>;
  return typeof name === "string" && Array.isArray(permissions);
});

export const takeRoleDraft = handoff.take;

/** The address of the new role's page, filled in with what was drafted in the chat. */
export const roleDraftHref = (draft: RoleDraft): string => `/settings/people/roles/new?draft=${encodeURIComponent(handoff.save(draft))}`;
