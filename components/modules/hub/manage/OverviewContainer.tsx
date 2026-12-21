"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import type { Overview, OverviewPage } from "@/models/hub";
import { cn } from "@/lib/cn";
import { useHubOverview } from "../hooks";
import { mustReadHint } from "./overviewHints";
import { HubHeading, HubLoadError, LoadingBlock, ProgressBar, SkeletonRows, useHubDates } from "../shared";
import { useCanAccess } from "@/components/auth";
import { useNewPage } from "../reader/useNewPage";
import { ManageFrame } from "./ManageFrame";
import { ManagePostRowView, PostEditorDialog, usePostDialog } from "./posts";
import { useRemind } from "./remind";

/** A compact stat tile: the label, the number, one line of hint. */
export const StatTile: React.FC<{ label: string; value: React.ReactNode; hint: string; href: string; pending?: boolean }> = ({
  label,
  value,
  hint,
  href,
  pending = false,
}) => (
  <Link
    href={href}
    className={cn(
      "flex h-[116px] flex-col rounded-panel px-5 pt-4 pb-3.5 no-underline transition-colors",
      pending ? "bg-status-pending-bg text-status-pending-text hover:brightness-95" : "bg-subtle hover:bg-mist",
    )}
  >
    <span className={cn("text-hint", pending ? "text-status-pending-text" : "text-tertiary")}>{label}</span>
    <span className={cn("mt-2 truncate text-hub-stat tabular-nums", pending ? "text-status-pending-text" : "text-primary")}>{value}</span>
    <span className={cn("mt-1.5 truncate text-hint", pending ? "text-status-pending-text" : "text-tertiary")}>{hint}</span>
  </Link>
);

/** The tiles' hints, from the overview's numbers. */
export const useOverviewHints = () => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const lastMonth = new Date();
  lastMonth.setDate(1);
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  const month = dates.month(lastMonth.toISOString());
  return (o: Overview) => {
    const diff = o.postsThisMonth - o.postsLastMonth;
    return {
      posts:
        o.postsThisMonth === 0 && o.postsLastMonth === 0
          ? t("manage.tiles.noPosts")
          : diff > 0
            ? t("manage.tiles.more", { count: diff, month })
            : diff < 0
              ? t("manage.tiles.fewer", { count: -diff, month })
              : t("manage.tiles.same", { month }),
      drafts:
        o.scheduled === 0
          ? o.drafts === 0
            ? t("manage.tiles.noDrafts")
            : t("manage.tiles.nothingScheduled")
          : o.scheduled === 1
            ? t("manage.tiles.oneScheduled", { date: dates.short(o.nearestScheduled) })
            : t("manage.tiles.manyScheduled", { count: o.scheduled, date: dates.short(o.nearestScheduled) }),
      mustRead: ((h) => t(`manage.tiles.${h.key}`, h.values))(mustReadHint(o)),
      missed:
        o.missedPeople === 0
          ? t("manage.tiles.onTime")
          : o.missedPages > 1
            ? t("manage.tiles.missedPages", { count: o.missedPages })
            : (o.missedPageTitle ?? ""),
    };
  };
};

const MustReadRow: React.FC<{ page: OverviewPage }> = ({ page }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const remind = useRemind();
  return (
    <li className="relative flex items-center gap-4 border-b border-divider py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline gap-4">
          <Link href={`/hub/manage/pages/${page.id}/agreed`} className="min-w-0 truncate text-card-title text-primary no-underline after:absolute after:inset-0 hover:underline">
            {page.title}
          </Link>
          <span className="ml-auto shrink-0 text-hint text-tertiary tabular-nums">{t("manage.agreedOf", { agreed: page.agreed, needed: page.needed })}</span>
        </div>
        <ProgressBar value={page.agreed} max={page.needed} />
        {page.pastDeadline ? (
          <span className="text-hint text-status-pending-text">{t("manage.deadlineWas", { date: dates.short(page.dueOn) })}</span>
        ) : (
          <span className="text-hint text-tertiary">{t("manage.due", { date: dates.short(page.dueOn) })}</span>
        )}
      </div>
      {page.remindable > 0 && (
        <Button type="button" variant="secondary" size="sm" className="relative z-10" onClick={() => remind(page.id, [], page.remindable)}>
          {t("manage.remindN", { count: page.remindable })}
        </Button>
      )}
    </li>
  );
};

/** Overview: four tiles, the newest posts, and the open must-read pages with Remind. */
export const OverviewContainer: React.FC = () => {
  const t = useTranslations("hub");
  const overview = useHubOverview();
  const hints = useOverviewHints();
  const dialog = usePostDialog();
  const newPage = useNewPage();
  const canNews = useCanAccess("HUB.NEWS", "EDIT");
  const canHandbook = useCanAccess("HUB.HANDBOOK", "EDIT");
  const o = overview.data;

  return (
    <ManageFrame
      actions={
        <>
          {canNews && (
            <Button glyph="add" type="button" variant="secondary" onClick={dialog.openNew}>
              {t("manage.newPost")}
            </Button>
          )}
          {canHandbook && (
            <Button glyph="add" type="button" variant="secondary" loading={newPage.busy} onClick={() => void newPage.create()}>
              {t("manage.newPage")}
            </Button>
          )}
        </>
      }
    >
      {overview.isLoading ? (
        <LoadingBlock
          skeleton={
            <div className="flex flex-col gap-10">
              <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-[116px] rounded-panel" />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-16 min-[1280px]:grid-cols-[7fr_5fr]">
                <SkeletonRows count={3} height="h-20" />
                <SkeletonRows count={3} height="h-20" />
              </div>
            </div>
          }
        />
      ) : overview.isError || !o ? (
        <HubLoadError
          error={overview.error}
          title={t("manage.overviewError")}
          line={t("manage.overviewErrorLine")}
          onRetry={() => void overview.refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
            <StatTile label={t("manage.tiles.postsThisMonth")} value={o.postsThisMonth} hint={hints(o).posts} href="/hub/manage/posts" />
            <StatTile label={t("manage.tiles.drafts")} value={o.drafts} hint={hints(o).drafts} href="/hub/manage/posts?status=DRAFT" />
            <StatTile label={t("manage.tiles.mustReadOpen")} value={o.openMustRead} hint={hints(o).mustRead} href="/hub/manage/pages" />
            <StatTile
              label={t("manage.tiles.missed")}
              value={t("manage.tiles.people", { count: o.missedPeople })}
              hint={hints(o).missed}
              pending={o.missedPeople > 0}
              href={o.missedPages === 1 && o.missedPageId ? `/hub/manage/pages/${o.missedPageId}/agreed` : "/hub/manage/pages"}
            />
          </div>
          <div className="mt-10 grid grid-cols-1 gap-16 min-[1280px]:grid-cols-[7fr_5fr]">
            <section className="flex min-w-0 flex-col gap-2" aria-labelledby="hub-overview-posts">
              <div className="flex h-9 items-center">
                <HubHeading id="hub-overview-posts">{t("manage.postsColumn")}</HubHeading>
                <Link href="/hub/manage/posts" className="ml-auto text-hub-small font-medium text-accent no-underline hover:underline">
                  {t("manage.allPosts")}
                </Link>
              </div>
              {o.latestPosts.length === 0 ? (
                <EmptyState compact scene="announcements" title={t("manage.posts.emptyTitle")} description="" onCreate={dialog.openNew} createLabel={t("manage.newPost")} />
              ) : (
                <ul className="flex flex-col">
                  {o.latestPosts.slice(0, 3).map((post) => (
                    <ManagePostRowView key={post.id} post={post} compact onEdit={dialog.openEdit} />
                  ))}
                </ul>
              )}
            </section>
            <section className="flex min-w-0 flex-col gap-2" aria-labelledby="hub-overview-mustread">
              <div className="flex h-9 items-center">
                <HubHeading id="hub-overview-mustread">{t("manage.mustReadColumn")}</HubHeading>
                <Link href="/hub/manage/pages" className="ml-auto text-hub-small font-medium text-accent no-underline hover:underline">
                  {t("manage.allPages")}
                </Link>
              </div>
              {o.mustRead.length === 0 ? (
                <EmptyState compact scene="policies" title={t("manage.noMustRead")} description={t("manage.noMustReadLine")} />
              ) : (
                <ul className="flex flex-col">
                  {o.mustRead.slice(0, 3).map((page) => (
                    <MustReadRow key={page.id} page={page} />
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
      <PostEditorDialog open={dialog.open} postId={dialog.postId} onOpenChange={(open) => !open && dialog.close()} />
    </ManageFrame>
  );
};
