"use client";

import { navigationOptions } from "@/lib/navigation/postLink";
import { FC, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useDisplayLanguage } from "@/lib/date";
import { Delete02Icon, Settings01Icon, StarIcon, TickDouble02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { cn } from "@/lib/cn";
import type { Notification } from "@/models/notifications";
import { useInboxSummary, useNotificationPages } from "@/components/modules/notifications/hooks/useNotifications";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { showError } from "@/lib/errors/errorToast";
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkAllNotificationsSeen,
  useMarkNotificationRead,
  useRestoreNotification,
  useSetNotificationStarred,
} from "@/components/modules/notifications/hooks/useNotificationMutations";
import {
  categoryLabel,
  dateGroup,
  presentNotification,
  timeAgo,
  type DateGroup,
} from "@/components/modules/notifications/components/notificationPresenter";
import { NotificationActions } from "@/components/modules/notifications/components/NotificationActions";
import { SearchBox } from "@/components/ui/SearchBox";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import {
  INBOX_FILTERS,
  INBOX_FILTER_LABEL_KEYS,
  matchesInboxFilter,
  needsAction,
  parseInboxFilter,
  type InboxFilter,
} from "@/components/modules/notifications/utils/inboxFilters";
import { requestIdOf } from "@/components/modules/timeOff/lib/requestLink";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import PageTitle from "@/components/layout/PageTitle";

const ALL_CATEGORIES = "__all__";

const NotificationRow: FC<{
  notification: Notification;
  onOpen: (n: Notification) => void;
  onToggleStar: (n: Notification) => void;
  onDelete: (n: Notification) => void;
  busy: boolean;
}> = ({ notification, onOpen, onToggleStar, onDelete, busy }) => {
  const t = useTranslations("notifications");
  const language = useDisplayLanguage();
  const tCommon = useTranslations("common");
  const { title, message, icon, href } = presentNotification(notification, t, language);
  const clickable = href !== null || !notification.read;

  return (
    <div
      className={cn(
        "group flex gap-3 rounded-card border border-divider p-4 transition-colors",
        !notification.read && "bg-subtle/60",
        clickable && "cursor-pointer hover:border-field",
      )}
      onClick={() => onOpen(notification)}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-card">
        <Icon icon={icon} className="text-secondary" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {/* The titles are written in sentence case where they are built; `capitalize` here title-cased every
              word on top of that and produced "Holidays Changed At The Source". */}
          <p className="truncate font-medium text-primary">{title}</p>
          {!notification.read && <span className="h-2 w-2 shrink-0 rounded-pill bg-accent" />}
        </div>
        {message && <p className="mt-0.5 text-body whitespace-pre-line text-tertiary">{message}</p>}
        <div className="mt-1 flex items-center gap-2">
          <p className="text-hint text-tertiary">{timeAgo(notification.createdAt, t, language)}</p>
          {notification.category && (
            <span className="rounded-pill bg-mist px-2 py-0.5 text-hint font-medium text-secondary">
              {categoryLabel(notification.category, t)}
            </span>
          )}
        </div>
        <NotificationActions notification={notification} />
      </div>

      <div className="flex shrink-0 items-start gap-1" onClick={(e) => e.stopPropagation()}>
        <Button type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={notification.starred ? t("inbox.unstar") : t("inbox.star")}
          disabled={busy}
          onClick={() => onToggleStar(notification)}
        >
          <Icon icon={StarIcon} className={cn("h-4 w-4", notification.starred ? "fill-status-pending-icon text-status-pending-icon" : "text-tertiary")} />
        </Button>
        <Button type="button"
          variant="ghost"
          size="icon-sm" className="text-tertiary hover:text-danger-text"
          aria-label={tCommon("actions.delete")}
          disabled={busy}
          onClick={() => onDelete(notification)}
        >
          <Icon icon={Delete02Icon} size="sm" />
        </Button>
      </div>
    </div>
  );
};

export const NotificationsInbox: FC = () => {
  const tCommon = useTranslations("common");
  const t = useTranslations("notifications");
  const language = useDisplayLanguage();
  const router = useRouter();
  const leaveHref = useLeaveRequestHref();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const markAllSeen = useMarkAllNotificationsSeen();
  const setStarred = useSetNotificationStarred();
  const remove = useDeleteNotification();
  const restore = useRestoreNotification();

  /* The status filter lives in the URL (`?filter=needs-action`), so a link can open the inbox on it — home's
     *Waiting on You* and the board's "Review" do (sitting 2, H5). */
  const status: InboxFilter = parseInboxFilter(searchParams?.get("filter"));
  const setStatus = (next: InboxFilter) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (next === "all") params.delete("filter");
    else params.set("filter", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);
  const [query, setQuery] = useState("");

  /* A page at a time (B5): the status and the category are asked of the server; the counts and the chips come from
     its summary of the whole inbox, not from what happens to be loaded. */
  const { data: summary } = useInboxSummary();
  const pages = useNotificationPages(status, category === ALL_CATEGORIES ? null : category);
  const isLoading = pages.isLoading;
  /** Deleted (B2): hidden at once while the delete is on its way; back if it is refused or undone. */
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(new Set());
  const all = useMemo(
    () => (pages.data?.pages ?? []).flatMap((page) => page.items).filter((n) => !hiddenIds.has(n.id)),
    [pages.data, hiddenIds],
  );

  /* The badge counts what has not been seen, and being on this page is seeing it: clear it when the inbox
     opens and again whenever a refetch brings something new while it is open. Items stay unread until
     opened. */
  const hasUnseen = all.some((n) => !n.seen);
  useEffect(() => {
    if (isLoading) return;
    if (hasUnseen || pages.data === undefined) markAllSeen.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasUnseen, isLoading]);

  const counts = useMemo(
    () => ({
      all: summary?.all ?? all.length,
      unread: summary?.unread ?? all.filter((n) => !n.read).length,
      starred: summary?.starred ?? all.filter((n) => n.starred).length,
      "needs-action": summary?.needsAction ?? all.filter(needsAction).length,
    }),
    [summary, all],
  );

  // Categories actually present in the inbox — no empty placeholder chips.
  const categories = summary?.categories ?? [];

  /* Search reads the words on the screen, which only the browser composes — so a search keeps loading pages until the
     whole inbox is in hand. An inbox is bounded (read lines are kept a year, B1). */
  const searching = query.trim().length > 0;
  useEffect(() => {
    if (searching && pages.hasNextPage && !pages.isFetchingNextPage) void pages.fetchNextPage();
  }, [searching, pages.hasNextPage, pages.isFetchingNextPage, pages]);

  /** The end of the list: in view, the next page loads. */
  const sentinel = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = sentinel.current;
    if (!node || !pages.hasNextPage) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !pages.isFetchingNextPage) void pages.fetchNextPage();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [pages.hasNextPage, pages.isFetchingNextPage, pages]);

  const unhide = (id: string) =>
    setHiddenIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

  /**
   * A reversal (DECISIONS.md § "Undo and the Admin role", U-1): a delete tells nobody, so it is sent at once and Undo
   * restores the line. Nothing waits in the page.
   */
  const deleteWithUndo = (n: Notification) => {
    setHiddenIds((prev) => new Set(prev).add(n.id));
    remove.mutate(n.id, {
      onSuccess: () =>
        showUndoToast({
          message: t("inbox.deleted"),
          onUndo: async () => {
            await restore.mutateAsync(n.id);
            unhide(n.id);
          },
        }),
      onError: (error) => {
        unhide(n.id);
        showError(error);
      },
    });
  };

  const filtered = useMemo(() => {
    let rows = all.filter((n) => matchesInboxFilter(n, status));
    if (category !== ALL_CATEGORIES) rows = rows.filter((n) => n.category === category);

    /* Searched on what the reader can actually see — the presented title and message, not the raw
       record — so a hit always corresponds to text on the screen. */
    const needle = query.trim().toLowerCase();
    if (needle) {
      rows = rows.filter((n) => {
        const { title, message } = presentNotification(n, t, language);
        return (
          title.toLowerCase().includes(needle) ||
          (message ?? "").toLowerCase().includes(needle) ||
          categoryLabel(n.category, t).toLowerCase().includes(needle)
        );
      });
    }
    return rows;
  }, [all, status, category, query, t, language]);

  // Group the visible rows into date sections, preserving the (newest-first) server order within each.
  const groups = useMemo(() => {
    const map = new Map<string, { group: DateGroup; items: Notification[] }>();
    for (const n of filtered) {
      const g = dateGroup(n.createdAt);
      const bucket = map.get(g.key) ?? { group: g, items: [] };
      bucket.items.push(n);
      map.set(g.key, bucket);
    }
    return [...map.values()].sort((a, b) => a.group.order - b.group.order);
  }, [filtered]);

  const handleOpen = (n: Notification) => {
    if (!n.read) {
      markRead.mutate(n.id);
    }
    const { href } = presentNotification(n, t);
    // A request opens in full over the inbox, not over Home (AQ-12 b).
    const requestId = requestIdOf(href);
    if (requestId) {
      router.push(leaveHref(requestId));
    } else if (href) {
      // A post opens in a dialog over the inbox (company-hub-post-dialog).
      router.push(href, navigationOptions(href));
    }
  };

  const busy = setStarred.isPending || remove.isPending;

  // A view that holds nothing yet; a search that missed is NoResults below (the designers' ES2, ES5).
  const emptyTitle =
    status === "unread"
      ? t("inbox.empty.unread")
      : status === "starred"
        ? t("inbox.empty.starred")
      : status === "needs-action"
        ? t("inbox.empty.needsAction")
        : category !== ALL_CATEGORIES
          ? t("inbox.empty.category")
          : t("inbox.empty.none");

  return (
    <div className="mx-auto flex h-[calc(100cqh-6rem)] w-full max-w-5xl flex-col gap-4 overflow-hidden">
      <div className="shrink-0 space-y-4">
      <section className="flex items-end justify-between gap-4">
        <div>
          <PageTitle>{t("inbox.title")}</PageTitle>
          {/* Nothing is known before the first answer, so the line says nothing rather than "caught up". */}
          {isLoading ? (
            <div aria-hidden className="mt-2 h-4 w-28 shimmer rounded-tag bg-mist" />
          ) : (
            <p className="mt-1 text-body text-tertiary">
              {counts.unread > 0 ? t("inbox.unread", { count: counts.unread }) : t("inbox.caughtUp")}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* With nothing unread there is nothing to mark: hidden, not greyed (NEVER-DISABLED) — the line says "caught up". */}
          {counts.unread > 0 && (
            <Button type="button"
              variant="secondary"
              size="sm"
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              <Icon icon={TickDouble02Icon} size="sm" />
              {t("inbox.markAllRead")}
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" aria-label={t("inbox.preferences")} asChild>
            <Link href="/preferences">
              <Icon icon={Settings01Icon} size="sm" className="text-tertiary" />
            </Link>
          </Button>
        </div>
      </section>

      <div className="flex flex-col gap-3">
        <SearchBox value={query} onChange={setQuery}/>

        <div className="flex gap-1">
          {INBOX_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={status === f}
              onClick={() => setStatus(f)}
              className={cn(
                "flex items-center gap-1.5 rounded-control px-3 py-1.5 text-body transition-colors",
                status === f ? "bg-accent-muted font-medium text-accent-text" : "text-tertiary hover:bg-subtle hover:text-primary",
              )}
            >
              {t(INBOX_FILTER_LABEL_KEYS[f])}
              <span
                className={cn(
                  "rounded-pill px-1.5 text-hint",
                  status === f ? "bg-accent text-on-accent" : "bg-mist text-tertiary",
                )}
              >
                {counts[f]}
              </span>
            </button>
          ))}
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {[ALL_CATEGORIES, ...categories].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-pill border px-3 py-1 text-hint font-medium transition-colors",
                  category === c
                    ? "border-inverse bg-inverse text-on-inverse"
                    : "border-divider text-tertiary hover:bg-subtle",
                )}
              >
                {c === ALL_CATEGORIES ? t("inbox.allCategories") : categoryLabel(c, t)}
              </button>
            ))}
          </div>
        )}
      </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pb-2">
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 shimmer rounded-control border border-divider bg-subtle" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        // A search that missed is the magnifier; a search narrowed by a status or a category too, the funnel (I2).
        query.trim() ? (
          <NoResults
            fill
            scene={status !== "all" || category !== ALL_CATEGORIES ? "no-match-s" : "no-results-s"}
            title={tCommon("emptyState.nothingCalled", { query: query.trim() })}
          />
        ) : (
          <EmptyState
            fill
            scene="all-caught-up"
            title={emptyTitle}
            description={status === "all" && category === ALL_CATEGORIES ? t("inbox.empty.noneLine") : ""}
          />
        )
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map(({ group, items }) => (
            <div key={group.key} className="flex flex-col gap-2">
              <p className="px-1 text-hint font-semibold text-tertiary">
                {t(`inbox.dateGroup.${group.key}`)}
              </p>
              {items.map((n) => (
                <NotificationRow
                  key={n.id}
                  notification={n}
                  busy={busy}
                  onOpen={handleOpen}
                  onToggleStar={(x) => setStarred.mutate({ id: x.id, starred: !x.starred })}
                  onDelete={deleteWithUndo}
                />
              ))}
            </div>
          ))}
          {pages.isFetchingNextPage && <div className="h-20 shimmer rounded-control border border-divider bg-subtle" />}
          <div ref={sentinel} aria-hidden className="h-px" />
        </div>
      )}
      </div>
    </div>
  );
};

export default NotificationsInbox;
