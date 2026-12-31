"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TickDouble02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { MovingBlock } from "@/components/ui/ListMotion";
import type { useNotificationPages } from "@/components/modules/notifications/hooks/useNotifications";
import type { InboxDay, Notification } from "@/models/notifications";
import { UpdateRow, UpdateRowSkeleton } from "./UpdateRow";

type Pages = ReturnType<typeof useNotificationPages>;

/** The loaded lines under their days, as the server cut them; a day with nothing loaded yet is left out. */
export const groupByDay = (items: Notification[], days: InboxDay[]): { day: InboxDay; items: Notification[] }[] => {
  const cut = days.map((day) => ({ day, from: Date.parse(day.from), to: Date.parse(day.to), items: [] as Notification[] }));
  items.forEach((item) => {
    const at = Date.parse(item.createdAt);
    cut.find(({ from, to }) => at >= from && at < to)?.items.push(item);
  });
  return cut.filter((group) => group.items.length > 0).map(({ day, items: own }) => ({ day, items: own }));
};

/** Updates by day, the older ones read as the reader scrolls to them. */
export const UpdateDays: React.FC<{
  pages: Pages;
  /** What a row's button does; undefined for a row with none. */
  action: (notification: Notification) => React.ComponentProps<typeof UpdateRow>["action"];
  onClearDay?: (day: InboxDay) => void;
}> = ({ pages, action, onClearDay }) => {
  const t = useTranslations("notifications");
  const { data, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = pages;
  const end = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = end.current;
    // A page that failed is asked for again by the next scroll, not in a loop.
    if (!el || !hasNextPage || isFetchingNextPage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && void fetchNextPage(), {
      rootMargin: isFetchNextPageError ? "0px" : "400px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const groups = groupByDay(data?.pages.flatMap((page) => page.items) ?? [], data?.pages[0]?.days ?? []);
  return (
    <MovingBlock view={String(data?.pages.length)} className="flex min-w-0 flex-col gap-7">
      {groups.map(({ day, items }, index) => {
        const name = t(`inbox.day.${day.key}`);
        // History counts what is loaded, and only a day that ended above what is not.
        const count = day.count ?? (index < groups.length - 1 || !hasNextPage ? items.length : null);
        return (
          <section key={day.key} aria-label={name}>
            <header className="flex items-center gap-2 px-4 pb-1 max-md:px-2">
              <h2 className="font-heading text-card-title text-primary">{name}</h2>
              {count !== null && <span className="text-label font-normal text-tertiary">{count}</span>}
              {onClearDay && (
                <button
                  type="button"
                  aria-label={t("inbox.clearAllOf", { day: name })}
                  onClick={() => onClearDay(day)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-tag text-label text-tertiary outline-none hover:text-primary focus-visible:shadow-focus"
                >
                  <Icon icon={TickDouble02Icon} size="sm" />
                  {t("inbox.clearAll")}
                </button>
              )}
            </header>
            <ul>
              {items.map((item) => (
                <UpdateRow key={item.id} notification={item} day={day.key} action={action(item)} />
              ))}
            </ul>
          </section>
        );
      })}
      {hasNextPage && (
        <div ref={end}>
          <UpdateRowSkeleton />
          <UpdateRowSkeleton />
        </div>
      )}
    </MovingBlock>
  );
};

export const UpdateDaysSkeleton = () => (
  <div className="flex flex-col" aria-busy="true">
    {[0, 1, 2, 3, 4, 5].map((i) => <UpdateRowSkeleton key={i} />)}
  </div>
);
