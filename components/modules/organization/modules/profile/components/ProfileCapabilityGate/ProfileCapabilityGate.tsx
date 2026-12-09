"use client";

import * as React from "react";

import { useUser } from "@/components/hooks/useUser/useUser";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import type { ResourceCode } from "@/models/access";

type Props = {
  userId: string;
  resource: ResourceCode;
  action?: "VIEW" | "EDIT" | "MANAGE";
  children: React.ReactNode;
};

/**
 * Gates a profile tab on what the caller may do **to this person**, as the server resolved it (`PermissionGate` asks
 * "anywhere"). Not derived locally — that would copy the permission model. UX only; the endpoints check.
 */
export function ProfileCapabilityGate({ userId, resource, action = "VIEW", children }: Props) {
  const { data: user, error } = useUser(userId);

  // A refusal is an answer and gets the refusal screen; anything else is a failure and says so, never a blank tab.
  if (error instanceof ForbiddenError) return <AccessDenied compact/>;
  if (error) return <ErrorState error={error} compact/>;

  // The profile is server-rendered with the user already in the SWR cache, so this is a lookup
  // rather than a fetch; while it is genuinely absent, render nothing rather than flashing a
  // refusal that may turn out to be wrong.
  if (!user) return null;

  const allowed = (user.capabilities?.[resource] ?? []).includes(action);
  if (allowed) return <>{children}</>;
  // A tab the reader may not view is not in the tab row, and `ProfileTabsNav` sends whoever typed its address to
  // their first visible tab — so nothing is drawn in the moment before that, not a refusal that flashes.
  if (action === "VIEW") return null;
  // Compact, because this gate guards a **tab** and not a page. A full-page 403 would render under the person's own header, offering "Back to dashboard" to
  // somebody who is standing on a profile with three other tabs they may read.
  return <AccessDenied compact/>;
}
