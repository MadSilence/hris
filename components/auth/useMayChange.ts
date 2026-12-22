"use client";

import { useCanAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { ResourceCode } from "@/models/access";

/** Whether the reader may change a thing by who made it: their own with EDIT, anybody's with MANAGE. */
export function useMayChange(resource: ResourceCode): (makerId: string | null | undefined) => boolean {
  const { userId } = useCurrentUser();
  const edits = useCanAccess(resource, "EDIT");
  const manages = useCanAccess(resource, "MANAGE");
  return (makerId) => manages || (edits && Boolean(userId) && makerId === userId);
}
