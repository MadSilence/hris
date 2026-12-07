"use client";

import React, { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { AccessAction, AccessCheck, AccessScope, ResourceCode } from "@/models/access";
import { PermissionGate } from "./PermissionGate";
import { AccessDenied } from "./AccessDenied";

/**
 * `PermissionGate` for a whole page: defaults the fallback to the full-page 403 and the loading state to a skeleton,
 * so a page never renders an empty `main` while `/me/access` loads. Inline gates keep the old defaults on purpose —
 * a spinner where a button should be is worse than a gap.
 */
export const PageGate: React.FC<{
  children: ReactNode;
  resource?: ResourceCode;
  action?: AccessAction;
  scope?: AccessScope;
  anyOf?: AccessCheck[];
  allOf?: AccessCheck[];
  /** Overrides the refusal screen. Defaults to the full-page 403. */
  fallback?: ReactNode;
}> = ({ children, fallback, ...checks }) => (
  <PermissionGate
    {...checks}
    fallback={fallback ?? <AccessDenied/>}
    loadingFallback={<PageGateSkeleton/>}
  >
    {children}
  </PermissionGate>
);

/** Deliberately generic: the gate does not know what the page looks like. */
const PageGateSkeleton: React.FC = () => {
  const t = useTranslations("common");
  return (
  <div className="flex flex-col gap-4 p-6" aria-busy="true" aria-live="polite">
    <span className="sr-only">{t("access.checking")}</span>
    <Skeleton className="h-7 w-56"/>
    <Skeleton className="h-4 w-80"/>
    <Skeleton className="h-64 w-full rounded-popover"/>
  </div>
  );
};
