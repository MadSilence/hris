"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { NodRing } from "@/components/desact/nod";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/desact/button";
import { SearchBox } from "@/components/ui/SearchBox";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useHubHome, useHubPosts } from "../hooks";
import { HubLoadError, HubPage, HubState, HubTitle, LoadingBlock, NewsRow, PinnedPost, SkeletonRows, useHubDates } from "../shared";
import { useFeedScope } from "./HomeParts";
import { FeedScopeSwitch } from "./HubHomeContainer";
import BackLink from "@/components/layout/BackLink";
import { byMonth, isoToday } from "@/lib/date";

/**
 * All news: For me / Everyone, search, the pinned post, then the posts by month — 20 at a time, the next 20 as
 * the reader nears the end. Posts have no type, so there are no type chips.
 */
export const NewsContainer: React.FC = () => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const [scope, setScope] = useFeedScope();
  const [query, setQuery] = React.useState("");
  const q = useDebouncedValue(query.trim(), 300);
  const posts = useHubPosts(scope, q);
  const sentinel = React.useRef<HTMLDivElement>(null);

  const items = React.useMemo(() => posts.data?.pages.flatMap((p) => p.items) ?? [], [posts.data]);
  // The pinned post is the company's one message to everybody: it stays on top under "For me" as well, where the list
  // itself holds only what is written to the reader. The hub's home answers it either way.
  const home = useHubHome(scope);
  const pinned = !q ? items.find((p) => p.pinned) ?? (scope === "FOR_ME" ? home.data?.pinned ?? null : null) : null;
  const rest = pinned ? items.filter((p) => p.id !== pinned.id) : items;
  const groups = byMonth(rest, (post) => post.publishedAt);
  const searched = Boolean(q);

  React.useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && posts.hasNextPage && !posts.isFetchingNextPage) void posts.fetchNextPage();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [posts]);

  const today = isoToday();
  const monthTitle = ({ month }: { month: string }) => {
    if (!month) return "";
    if (month === today.slice(0, 7)) return t("news.thisMonth");
    const first = `${month}-01`;
    return month.slice(0, 4) === today.slice(0, 4) ? dates.month(first) : dates.monthYear(first);
  };

  return (
    <HubPage width="column">
      <BackLink parent={{ href: "/hub", label: t("home.title") }} />
      <div className="mt-3 flex items-center gap-4">
        <HubTitle>{t("news.title")}</HubTitle>
        <SearchBox searchIn="news" className="ml-auto" value={query} onChange={setQuery} aria-label={t("news.search")} />
      </div>
      <div className="mt-7 flex items-center">
        <FeedScopeSwitch value={scope} onChange={setScope} />
      </div>

      <div className="mt-9 flex flex-1 flex-col gap-8">
        {posts.isLoading ? (
          <LoadingBlock skeleton={<SkeletonRows count={6} height="h-20" />} />
        ) : posts.isError ? (
          <HubLoadError error={posts.error} title={t("news.error")} onRetry={() => void posts.refetch()} />
        ) : items.length === 0 && !pinned ? (
          searched ? (
            <HubState
              scene="no-results-s"
              size="s"
              title={t("news.noMatch")}
            />
          ) : scope === "FOR_ME" ? (
            <EmptyState
              compact
              scene="announcements"
              title={t("news.forMeEmptyTitle")}
              description=""
              action={
                <Button type="button" variant="link" onClick={() => setScope("ALL")}>
                  {t("news.forMeEmptyAction")}
                </Button>
              }
            />
          ) : (
            <EmptyState scene="announcements" title={t("news.empty")} description="" />
          )
        ) : (
          <>
            {pinned && (
              <div className="-mb-1 border-b border-divider pb-7">
                <PinnedPost post={pinned} wide />
              </div>
            )}
            {groups.map((group) => (
              <section key={group.month} className="flex flex-col gap-1">
                <h2 className="text-hint font-medium text-tertiary">{monthTitle(group)}</h2>
                <ul className="flex flex-col">
                  {group.rows.map((post) => (
                    <NewsRow key={post.id} post={post} withSave />
                  ))}
                </ul>
              </section>
            ))}
            {posts.isFetchingNextPage && (
              <div className="flex justify-center py-4">
                <NodRing />
              </div>
            )}
          </>
        )}
        <div ref={sentinel} aria-hidden className="h-px" />
      </div>
    </HubPage>
  );
};
