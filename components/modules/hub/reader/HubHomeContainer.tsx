"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, File01Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useCanAccess } from "@/components/auth";
import { cn } from "@/lib/cn";
import type { FeedScope, HubHome } from "@/models/hub";
import { useHubHome } from "../hooks";
import { PostEditorDialog } from "../manage/posts";
import { HubSearchBox, HubHeading, HubLoadError, HubPage, HubSegmented, HubState, HubTitle, LoadingBlock, NewsRow, PinnedPost, SkeletonRows, useHubDates } from "../shared";
import { HubNewButton } from "./HubNewButton";
import { useNewPage } from "./useNewPage";
import { CelebrationStrip } from "./CelebrationStrip";
import { AgreeCallout, HandbookSectionCard, orderSectionCards, SavedPopover, SectionLinkArrow, useFeedScope } from "./HomeParts";

/** The For me / Everyone switch over the news. */
export const FeedScopeSwitch: React.FC<{ value: FeedScope; onChange: (next: FeedScope) => void }> = ({ value, onChange }) => {
  const t = useTranslations("hub");
  return (
    <HubSegmented
      aria-label={t("news.scopeLabel")}
      value={value}
      onChange={onChange}
      options={[
        { value: "FOR_ME", label: t("news.forMe") },
        { value: "ALL", label: t("news.everyone") },
      ]}
    />
  );
};

const NewsColumn: React.FC<{ home: HubHome; scope: FeedScope; onScope: (next: FeedScope) => void }> = ({ home, scope, onScope }) => {
  const t = useTranslations("hub");
  const rows = home.posts.filter((p) => p.id !== home.pinned?.id).slice(0, home.pinned ? 3 : 4);
  const nothing = !home.pinned && rows.length === 0;
  return (
    <section aria-labelledby="hub-news" className="flex min-w-0 flex-col gap-4">
      <div className="flex h-9 items-center gap-4">
        <HubHeading id="hub-news">{t("news.title")}</HubHeading>
        <span className="ml-auto" />
        <FeedScopeSwitch value={scope} onChange={onScope} />
        <SectionLinkArrow href="/hub/news">{t("news.allNews")}</SectionLinkArrow>
      </div>
      {nothing ? (
        scope === "FOR_ME" ? (
          <EmptyState
            compact
            scene="announcements"
            title={t("news.forMeEmptyTitle")}
            description=""
            action={
              <Button type="button" variant="link" onClick={() => onScope("ALL")}>
                {t("news.forMeEmptyAction")}
              </Button>
            }
          />
        ) : (
          <EmptyState compact scene="announcements" title={t("news.empty")} description="" />
        )
      ) : (
        <>
          {home.pinned && <PinnedPost post={home.pinned} />}
          <ul className={cn("flex flex-col", home.pinned && "border-t border-divider")}>
            {rows.map((post) => (
              <NewsRow key={post.id} post={post} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

const HandbookColumn: React.FC<{ home: HubHome; manager: boolean; onAddPage: () => void; adding: boolean }> = ({
  home,
  manager,
  onAddPage,
  adding,
}) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const cards = orderSectionCards(home.sections);
  const more = home.moreSections > 0 ? home.moreSections : Math.max(0, home.sections.length - 6);
  return (
    <section aria-labelledby="hub-handbook" className="@container/handbook flex min-w-0 flex-col gap-4">
      <div className="flex h-9 items-center gap-4">
        <HubHeading id="hub-handbook">{t("handbook.title")}</HubHeading>
        <SectionLinkArrow href="/hub/handbook" className="ml-auto">
          {t("handbook.open")}
        </SectionLinkArrow>
      </div>
      {cards.length === 0 ? (
        // Add a page only for someone who may edit the handbook. A fixed area, so switching For me / Everyone never
        // moves it.
        <HubState
          scene="documents"
          size="m160"
          titleSize="section"
          className="h-80 flex-none"
          title={t("handbook.empty")}
          line={t("handbook.emptyLine")}
          action={
            manager ? (
              <Button glyph="add" type="button" variant="secondary" loading={adding} onClick={onAddPage}>
                {t("handbook.addPage")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-2.5 @min-[400px]/handbook:grid-cols-2">
            {cards.map((section) => (
              <HandbookSectionCard key={section.id} section={section} />
            ))}
          </div>
          {more > 0 && (
            <SectionLinkArrow href="/hub/handbook">
              {t("handbook.moreSections", { count: more })}
              <Icon icon={ArrowRight01Icon} size="sm" />
            </SectionLinkArrow>
          )}
          {home.recentlyUpdated.length > 0 && (
            <div className="mt-12 flex flex-col">
              <p className="text-hint font-medium text-tertiary">{t("handbook.recentlyUpdated")}</p>
              <ul className="mt-2 flex flex-col border-t border-divider">
                {home.recentlyUpdated.slice(0, 3).map((page) => (
                  <li key={page.id} className="border-b border-divider">
                    <Link href={`/hub/handbook/${page.id}`} className="flex h-12 items-center gap-2 text-body text-primary no-underline hover:text-accent-text">
                      <Icon icon={File01Icon} size="sm" className="shrink-0 text-tertiary" />
                      <span className="min-w-0 truncate">{page.title}</span>
                      <span className="ml-auto shrink-0 text-hint text-tertiary">
                        {t("handbook.recentMeta", { section: page.sectionName ?? "", date: dates.short(page.updatedAt) })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
};

/**
 * The hub's home: what waits on the reader, the ask box, today's celebrations, then News and the Handbook side by
 * side. Each block loads and fails on its own.
 */
export const HubHomeContainer: React.FC = () => {
  const t = useTranslations("hub");
  const [scope, setScope] = useFeedScope();
  const home = useHubHome(scope);
  const canNews = useCanAccess("HUB.NEWS", "EDIT");
  const canHandbook = useCanAccess("HUB.HANDBOOK", "EDIT");
  const newPage = useNewPage();
  const [writingPost, setWritingPost] = React.useState(false);
  const data = home.data;
  const manager = canNews || canHandbook;
  const emptyHub = data && !data.pinned && data.posts.length === 0 && data.sections.length === 0 && scope === "ALL";

  return (
    <HubPage>
      <div className="flex flex-wrap items-center gap-4">
        <HubTitle>{t("home.title")}</HubTitle>
        {data && <AgreeCallout waiting={data.waiting} />}
        <span className="ml-auto flex items-center gap-2">
          <SavedPopover count={data?.savedCount ?? 0} />
          {manager && (
            <Button asChild variant="ghost" className="gap-2">
              <Link href="/hub/manage" className="no-underline">
                <Icon icon={Settings02Icon} size="sm" />
                {t("home.manage")}
              </Link>
            </Button>
          )}
          <HubNewButton
            canNews={canNews}
            canHandbook={canHandbook}
            busy={newPage.busy}
            onNewPost={() => setWritingPost(true)}
            onNewPage={() => void newPage.create()}
          />
        </span>
      </div>

      <HubSearchBox className="mt-6 w-full max-w-[480px]" placeholder={t("search.placeholder")} />

      {data && <CelebrationStrip flags={data.celebrations} />}

      {home.isLoading ? (
        <LoadingBlock
          className="mt-12"
          skeleton={
            <div className="grid grid-cols-1 gap-16 min-[1280px]:grid-cols-[7fr_5fr]">
              <div className="flex flex-col gap-4">
                <Skeleton className="h-[180px] w-full rounded-panel" />
                <SkeletonRows count={3} />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-14 rounded-card" />
                ))}
              </div>
            </div>
          }
        />
      ) : home.isError || !data ? (
        <HubLoadError error={home.error} title={t("home.newsError")} onRetry={() => void home.refetch()} />
      ) : emptyHub ? (
        <div className="mt-12">
          <EmptyState
            scene="company-hub"
            title={t("home.emptyTitle")}
            description={t("home.emptyLine")}
            action={
              manager ? (
                <div className="flex gap-3">
                  {canNews && (
                    <Button type="button" onClick={() => setWritingPost(true)}>
                      {t("home.emptyWrite")}
                    </Button>
                  )}
                  {canHandbook && (
                    <Button glyph="add" type="button" variant={canNews ? "secondary" : "primary"} loading={newPage.busy} onClick={() => void newPage.create()}>
                      {t("home.emptyAddPage")}
                    </Button>
                  )}
                </div>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-16 @min-[576px]/page:grid-cols-[7fr_4fr] @min-[576px]/page:gap-8 @min-[1000px]/page:grid-cols-[7fr_5fr] @min-[1000px]/page:gap-16">
          <NewsColumn home={data} scope={scope} onScope={setScope} />
          <HandbookColumn home={data} manager={canHandbook} adding={newPage.busy} onAddPage={() => void newPage.create()} />
        </div>
      )}
      <PostEditorDialog open={writingPost} postId={null} onOpenChange={setWritingPost} />
    </HubPage>
  );
};
