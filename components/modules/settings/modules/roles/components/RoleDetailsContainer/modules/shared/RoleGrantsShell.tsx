"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader } from "@/components/desact/card";
import { Skeleton } from "@/components/desact/skeleton";
import { Button } from "@/components/desact/button";
import { UnfoldLessIcon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SearchBox } from "@/components/ui/SearchBox";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { useCanAccess } from "@/components/auth/useAccess";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";

/**
 * Who may change a role's grants. Read-only on the owner role, which grants everything and is refused on save, and
 * while the roles load: until then "is it the owner role" reads as no, and a change made in that window is refused.
 */
export function useRoleGrantsGate(roleId: string) {
  const canEdit = useCanAccess("ROLES.ROLE", "EDIT");
  const { data: roles, isLoading } = useRoles();
  const isSystemRole = (roles ?? []).find((role) => role.id === roleId)?.systemOwner ?? false;
  return { canEdit, isSystemRole, readOnly: !canEdit || isSystemRole || isLoading };
}

type RoleGrantsShellProps = {
  title: string;
  subtitle: string;
  searchIn: React.ComponentProps<typeof SearchBox>["searchIn"];
  query: string;
  onQueryChange: (query: string) => void;
  allExpanded: boolean;
  onToggleAll: () => void;
  /** A change not yet saved: Reset and Review show, and leaving the page asks first. */
  dirty: boolean;
  saving: boolean;
  onReset: () => void;
  onReview: () => void;
  isLoading: boolean;
  error: unknown;
  loadFailedTitle: string;
  /** The grid. */
  children: React.ReactNode;
  /** The review and any other dialog of the tab. */
  dialogs: React.ReactNode;
};

/** The frame both grant grids share: header, search, expand, Reset and Review, loading, a failed read, leaving. */
export function RoleGrantsShell({
  title, subtitle, searchIn, query, onQueryChange, allExpanded, onToggleAll, dirty, saving, onReset, onReview,
  isLoading, error, loadFailedTitle, children, dialogs,
}: RoleGrantsShellProps) {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const leaveGuard = useUnsavedChangesGuard(dirty);

  return (
    <Card className="border-0 gap-3 px-0 pt-2">
      <CardHeader className="px-0 py-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-section-title">{title}</h2>
            <p className="text-body text-tertiary">{subtitle}</p>
          </div>

          <div className="flex flex-none flex-wrap items-center gap-2">
            <SearchBox searchIn={searchIn} value={query} onChange={onQueryChange}/>

            <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-secondary" onClick={onToggleAll}>
              <Icon icon={allExpanded ? UnfoldLessIcon : UnfoldMoreIcon} size="sm"/>
              {allExpanded ? t("roles.review.collapseAll") : t("roles.review.expandAll")}
            </Button>

            {dirty && (
              <>
                <Button type="button" variant="secondary" onClick={onReset} disabled={saving}>
                  {tCommon("actions.reset")}
                </Button>
                <Button type="button" onClick={onReview} disabled={saving}>
                  {t("roles.review.reviewAndSave")}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-0 pt-0 max-h-[calc(100cqh-328px)] overflow-y-auto">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, row) => <Skeleton key={row} className="h-10 w-full"/>)}
          </div>
        ) : error ? (
          <ErrorState error={error} title={loadFailedTitle} compact/>
        ) : (
          children
        )}
      </CardContent>

      {dialogs}

      <ConfirmCancelModal
        isOpen={leaveGuard.pendingHref !== null}
        onCancelAction={leaveGuard.stay}
        onConfirmAction={leaveGuard.leave}
        // Save goes through the review, as the page's own Save does: an access change is read before it is sent.
        onSaveAction={onReview}
      />
    </Card>
  );
}
