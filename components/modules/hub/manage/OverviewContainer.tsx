"use client";

import * as React from "react";
import { addDays, isoToday } from "@/lib/date";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { Overview, OverviewPage } from "@/models/hub";
import { cn } from "@/lib/cn";
import { useHubOverview } from "../hooks";
import { mustReadHint } from "./overviewHints";
import { HubLoadError, LoadingBlock, ProgressBar, useHubDates } from "../shared";
import { useCanAccess } from "@/components/auth";
import { useNewPage } from "../reader/useNewPage";
import { ManageFrame } from "./ManageFrame";
import { ManagePostRowView, PostEditorDialog, usePostDialog } from "./posts";
import { useRemind } from "./remind";

/** One number of the plaque: its name, the number, and a hint on its line. */
const Figure: React.FC<{ label: string; value: number; hint: string; href: string; late?: boolean }> = ({ label, value, hint, href, late = false }) => (
  <Link href={href} className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-control no-underline outline-none focus-visible:shadow-focus">
    <span className="truncate text-hint text-tertiary">{label}</span>
    <span className="flex min-w-0 items-baseline gap-2">
      <span className={cn("text-report-plaque tabular-nums", late ? "text-status-declined-text" : "text-primary")}>{value}</span>
      <span className={cn("truncate text-hint", late ? "text-status-declined-text" : "text-tertiary")}>{hint}</span>
    </span>
  </Link>
);

const PLAQUE = "flex flex-col gap-6 rounded-report bg-card py-4 pr-4 pl-6 shadow-report sm:flex-row sm:items-center";

/** A white card of the overview: its name, a line under it, the way to the whole tab. */
const Card: React.FC<{ id: string; title: string; line: string; all: { href: string; label: string } | null; children: React.ReactNode }> = ({
  id,
  title,
  line,
  all,
  children,
}) => (
  <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3.5 rounded-report bg-card px-6 pt-[22px] pb-5 shadow-report">
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col">
        <h2 id={id} className="text-section-title text-primary">{title}</h2>
        <span className="text-hint text-tertiary">{line}</span>
      </div>
      {all && (
        <Link href={all.href} className="inline-flex shrink-0 items-center gap-1 text-label text-accent-text no-underline hover:underline">
          {all.label}
          <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
        </Link>
      )}
    </div>
    {children}
  </section>
);

/** A card with nothing in it: the words and the way to the first one. */
const CardEmpty: React.FC<{ line: string; action: string; busy?: boolean; onCreate: (() => void) | null }> = ({ line, action, busy, onCreate }) => (
  <div className="flex flex-col items-start gap-3 pt-7 pb-2">
    <p className="text-body text-secondary">{line}</p>
    {onCreate && (
      <Button glyph="add" type="button" variant="secondary" loading={busy} onClick={onCreate}>
        {action}
      </Button>
    )}
  </div>
);

/** The tiles' hints, from the overview's numbers. */
export const useOverviewHints = () => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const month = dates.month(addDays(`${isoToday().slice(0, 7)}-01`, -1));
  return (o: Overview) => {
    const diff = o.postsThisMonth - o.postsLastMonth;
    return {
      posts:
        o.postsThisMonth === 0 && o.postsLastMonth === 0
          ? ""
          : diff > 0
            ? t("manage.tiles.more", { count: diff, month })
            : diff < 0
              ? t("manage.tiles.fewer", { count: -diff, month })
              : t("manage.tiles.same", { month }),
      drafts:
        o.scheduled === 0
          ? o.drafts === 0
            ? ""
            : t("manage.tiles.nothingScheduled")
          : o.scheduled === 1
            ? t("manage.tiles.oneScheduled", { date: dates.short(o.nearestScheduled) })
            : t("manage.tiles.manyScheduled", { count: o.scheduled, date: dates.short(o.nearestScheduled) }),
      mustRead: ((h) => (h ? t(`manage.tiles.${h.key}`, h.values) : ""))(mustReadHint(o)),
      missed:
        o.missedPeople === 0
          ? ""
          : t("manage.tiles.missedWhere", {
              count: o.missedPeople,
              where: o.missedPages > 1 ? t("manage.tiles.missedPages", { count: o.missedPages }) : (o.missedPageTitle ?? ""),
            }),
    };
  };
};

const MustReadRow: React.FC<{ page: OverviewPage }> = ({ page }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const remind = useRemind();
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-t border-divider py-3 first:border-t-0">
      <Link
        href={`/hub/manage/pages/${page.id}/agreed`}
        className="min-w-0 truncate text-body leading-8 font-medium text-primary no-underline after:absolute after:inset-0 hover:text-accent-text"
      >
        {page.title}
      </Link>
      {page.remindable > 0 ? (
        <Button type="button" variant="secondary" size="sm" className="relative z-10 justify-self-end" onClick={() => remind(page.id, [], page.remindable)}>
          {t("manage.remindN", { count: page.remindable })}
        </Button>
      ) : (
        <span />
      )}
      <ProgressBar value={page.agreed} max={page.needed} className="h-2" />
      <span className="text-right text-label font-normal text-secondary tabular-nums">{t("manage.agreedShort", { agreed: page.agreed, needed: page.needed })}</span>
      {page.dueOn ? (
        <span className={cn("text-hint", page.pastDeadline ? "text-status-declined-text" : "text-tertiary")}>
          {t(page.pastDeadline ? "manage.deadlineWas" : "manage.due", { date: dates.short(page.dueOn) })}
        </span>
      ) : null}
    </li>
  );
};

/** Overview: four numbers, the newest posts, and the open must-read pages with Remind. */
export const OverviewContainer: React.FC = () => {
  const t = useTranslations("hub");
  const tHub = useTranslations("settings.hub");
  const overview = useHubOverview();
  const hints = useOverviewHints();
  const dialog = usePostDialog();
  const newPage = useNewPage();
  const canNews = useCanAccess("HUB.NEWS", "EDIT");
  const canHandbook = useCanAccess("HUB.HANDBOOK", "EDIT");
  const o = overview.data;
  const figures = (data: Overview) => [
    { label: t("manage.tiles.postsThisMonth"), value: data.postsThisMonth, hint: hints(data).posts, href: "/hub/manage/posts" },
    { label: t("manage.tiles.drafts"), value: data.drafts, hint: hints(data).drafts, href: "/hub/manage/posts?status=DRAFT" },
    { label: t("manage.tiles.mustReadOpen"), value: data.openMustRead, hint: hints(data).mustRead, href: "/hub/manage/pages?mustRead=1" },
    {
      label: t("manage.tiles.missed"),
      value: data.missedPeople,
      hint: hints(data).missed,
      late: data.missedPeople > 0,
      href: data.missedPages === 1 && data.missedPageId ? `/hub/manage/pages/${data.missedPageId}/agreed` : "/hub/manage/pages?mustRead=1",
    },
  ];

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
            <Button glyph="add" type="button" loading={newPage.busy} onClick={() => void newPage.create()}>
              {t("manage.newPage")}
            </Button>
          )}
        </>
      }
    >
      {overview.isLoading ? (
        <LoadingBlock
          skeleton={
            <div className="flex flex-col gap-5">
              <div className={PLAQUE}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-1 flex-col gap-0.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-10 w-20" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-5 min-[1280px]:grid-cols-2">
                {[0, 1].map((i) => (
                  <Skeleton key={i} className="h-100 rounded-report" />
                ))}
              </div>
            </div>
          }
        />
      ) : overview.isError || !o ? (
        <HubLoadError
          error={overview.error}
          title={t("manage.error")}
          line={tHub("errorText")}
          onRetry={() => void overview.refetch()}
        />
      ) : (
        <div className="flex flex-col gap-5">
          <div className={PLAQUE}>
            {figures(o).map((figure, i) => (
              <React.Fragment key={figure.label}>
                {i > 0 && <span aria-hidden className="hidden h-11 w-px shrink-0 bg-divider sm:block" />}
                <Figure {...figure} />
              </React.Fragment>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 min-[1280px]:grid-cols-2">
            <Card
              id="hub-overview-posts"
              title={t("manage.postsColumn")}
              line={t("manage.postsLine")}
              all={canNews && o.latestPosts.length > 0 ? { href: "/hub/manage/posts", label: t("manage.allPosts") } : null}
            >
              {o.latestPosts.length === 0 ? (
                <CardEmpty line={t("manage.posts.emptyTitle")} action={t("manage.newPost")} onCreate={canNews ? dialog.openNew : null} />
              ) : (
                <ul className="flex flex-col">
                  {o.latestPosts.slice(0, 3).map((post) => (
                    <ManagePostRowView key={post.id} post={post} compact onEdit={dialog.openEdit} />
                  ))}
                </ul>
              )}
            </Card>
            <Card
              id="hub-overview-mustread"
              title={t("manage.mustReadColumn")}
              line={t("manage.mustReadLine")}
              all={canHandbook && o.mustRead.length > 0 ? { href: "/hub/manage/pages", label: t("manage.allPages") } : null}
            >
              {o.mustRead.length === 0 ? (
                <CardEmpty
                  line={t("manage.noMustRead")}
                  action={t("manage.newPage")}
                  busy={newPage.busy}
                  onCreate={canHandbook ? () => void newPage.create() : null}
                />
              ) : (
                <ul className="flex flex-col">
                  {o.mustRead.slice(0, 3).map((page) => (
                    <MustReadRow key={page.id} page={page} />
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
      <PostEditorDialog open={dialog.open} postId={dialog.postId} onOpenChange={(open) => !open && dialog.close()} />
    </ManageFrame>
  );
};
