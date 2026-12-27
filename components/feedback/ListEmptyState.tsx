"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AccessAction, ResourceCode } from "@/models/access";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@/components/desact/button";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import type { Scene } from "@/components/illustrations";

/**
 * Picks which of the empty screens a list is in, in one order so the lists cannot drift:
 * search first (a missed query is the more useful thing to say even over an empty list), then a filter that left
 * nothing (the funnel), then the archive, then nothing-yet. Getting the order wrong is silent: every branch renders
 * something plausible.
 */
export const ListEmptyState: React.FC<{
  /** The current search text. Anything non-blank selects the no-results screen. */
  query?: string;
  /** True when a filter (not the search box) is narrowing the list: the funnel screen, with no create action. */
  filtered?: boolean;
  /** The filtered screen's title, naming the list's things: "No people match". */
  noMatchTitle?: string;
  /** Takes every filter off — the filtered screen's one action, "Clear all". */
  onClearFilters?: () => void;
  /** True while the list is showing the archived view — the archive box, whatever the list's own scene. */
  archivedView?: boolean;
  /** The ring illustration of the nothing-yet screen. */
  scene: Scene;
  /** The nothing-yet heading: "No legal entities yet". */
  title: string;
  /** The nothing-yet sentence. Say what the thing is for, not that the list is empty. */
  description: string;
  /**
   * Set when nothing is left in view because every one of them was put away: the heading says none is active, for
   * "yet" is true only of a list nothing was ever added to.
   */
  allArchived?: { title: string; description?: string };
  /** The archived view's sentence. Defaults to a plain one. */
  archivedDescription?: string;
  onCreate?: () => void;
  createLabel?: string;
  /**
   * The permission the create action needs; without it the block renders without the create affordance.
   * Gated here rather than in {@link EmptyState} so that one stays a leaf that renders without a `QueryClientProvider`.
   */
  createAccess?: { resource: ResourceCode; action?: AccessAction };
  /** A control to render in place of the create button — see {@link EmptyState}. */
  action?: React.ReactNode;
  /** Fills the height its parent gives it — see {@link EmptyState}'s `fill`. */
  fill?: boolean;
  className?: string;
}> = ({
  query,
  filtered,
  archivedView,
  scene,
  title,
  description,
  noMatchTitle,
  onClearFilters,
  archivedDescription,
  allArchived,
  onCreate,
  createLabel,
  createAccess,
  action,
  fill,
  className,
}) => {
  const t = useTranslations("common");
  if (query?.trim()) {
    return (
      <NoResults
        title={t("emptyState.nothingCalled", { query: query.trim() })}
        fill={fill}
        className={className}
      />
    );
  }

  if (filtered) {
    return (
      <NoResults
        scene="no-match-s"
        title={noMatchTitle}
        hint={t("emptyState.tryFewerFilters")}
        action={
          onClearFilters ? (
            <Button type="button" variant="secondary" size="sm" onClick={onClearFilters}>
              {t("emptyState.clearAll")}
            </Button>
          ) : undefined
        }
        fill={fill}
        className={className}
      />
    );
  }

  // No create action here on purpose: the archive is filled by archiving, never by creating.
  if (archivedView) {
    return (
      <EmptyState
        scene="archive"
        title={t("emptyState.nothingArchived")}
        description={archivedDescription ?? t("emptyState.archivedDescription")}
        fill={fill}
        className={className}
      />
    );
  }

  const common = {
    scene,
    title: allArchived?.title ?? title,
    description: allArchived ? (allArchived.description ?? t("emptyState.allArchived")) : description,
    action,
    fill,
    className,
  };

  if (createAccess && onCreate) {
    return (
      <PermissionGate
        resource={createAccess.resource}
        action={createAccess.action ?? "EDIT"}
        fallback={<EmptyState {...common} />}
      >
        <EmptyState {...common} onCreate={onCreate} createLabel={createLabel} />
      </PermissionGate>
    );
  }

  return <EmptyState {...common} onCreate={onCreate} createLabel={createLabel} />;
};
