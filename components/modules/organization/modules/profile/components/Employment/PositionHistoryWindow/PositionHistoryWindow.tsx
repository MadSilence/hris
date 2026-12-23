"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Illustration } from "@/components/illustrations/Illustration";
import { usePositionHistory } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { durationOf } from "@/components/modules/organization/modules/profile/lib/tenure";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import type { PositionChange } from "@/models/user/PositionHistory";

/** One stop on the line: a ring, the line through it, and the text with its hairline above. */
const Stop: React.FC<{
  first: boolean;
  last: boolean;
  loading?: boolean;
  children: React.ReactNode;
}> = ({ first, last, loading = false, children }) => (
  <li className="relative flex gap-3.5">
    {!(first && last) && (
      <span
        aria-hidden
        className={cn(
          "absolute left-1 w-0.5",
          loading ? "bg-mist" : "bg-accent/50",
          first ? "top-6" : "top-0",
          last ? "h-6" : "bottom-0",
        )}
      />
    )}
    <span
      aria-hidden
      className={cn(
        "relative mt-5 size-2.5 shrink-0 rounded-pill",
        loading ? "bg-mist" : cn("border-2 border-accent", first ? "bg-accent" : "bg-overlay"),
      )}
    />
    <div className={cn("min-w-0 flex-1 py-3.5", !first && "border-t border-divider")}>{children}</div>
  </li>
);

const LOADING_WIDTHS = [
  ["w-30", "w-48", "w-65"],
  ["w-43", "w-48", "w-80"],
  ["w-23", "w-28", "w-58"],
];

/** A person's position changes, newest first, down to the day they started. */
export const PositionHistoryWindow: React.FC<{
  open: boolean;
  userId: string;
  firstName: string;
  onCloseAction: () => void;
}> = ({ open, userId, firstName, onCloseAction }) => {
  const t = useTranslations("organization");
  const formatDate = useDateFormatter();
  const { data, error, isFetching, refetch } = usePositionHistory(userId, open);
  const date = (iso: string) => formatDate(iso, { style: "medium" });
  const failed = Boolean(error) && !isFetching;

  const names = (values: (string | null)[]) =>
    values.length === 0
      ? t("profile.positionHistory.none")
      : values.map((name) => name ?? t("profile.positionHistory.deleted")).join(", ");
  const together = (parts: string[]) => parts.join(" · ");

  const change = (c: PositionChange) => (
    <>
      <b className="block text-record font-medium text-primary">{t(`profile.positionHistory.kinds.${c.kind}`)}</b>
      <span className="block text-label font-normal text-secondary [overflow-wrap:anywhere]">
        {c.byName ? t("profile.positionHistory.onBy", { date: date(c.on), name: c.byName }) : date(c.on)}
      </span>
      <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-body text-primary [overflow-wrap:anywhere]">
        <span>{together(c.fields.map((f) => t(`profile.positionHistory.fields.${f.field}`)))}</span>
        <span className="text-tertiary">{together(c.fields.map((f) => names(f.from)))}</span>
        {/* The arrow wraps with the new value, never alone. */}
        <span className="inline-flex min-w-0 items-start gap-1.5">
          <Icon icon={ArrowRight02Icon} className="mt-0.75 size-3.5 shrink-0"/>
          <span className="sr-only">{t("profile.positionHistory.to")}</span>
          <span className="min-w-0">{together(c.fields.map((f) => names(f.to)))}</span>
        </span>
      </span>
    </>
  );

  const since = data?.jobName && data.jobSince ? { job: data.jobName, date: date(data.jobSince) } : null;
  const duration = data?.jobSince ? durationOf(t, data.jobSince) : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCloseAction()}>
      <DialogContent
        frame="simple"
        aria-describedby={since ? undefined : ""}
        className="flex max-h-[min(760px,calc((100vh-2rem)/var(--dialog-scale,1)))] flex-col overflow-hidden p-10 sm:max-w-[560px]"
      >
        <DialogTitle className="shrink-0 pr-8 [overflow-wrap:anywhere]">
          {t("profile.positionHistory.title", { name: firstName })}
        </DialogTitle>
        {failed ? (
          <div role="alert" className="mt-8 flex flex-col items-center text-center">
            <Illustration scene="something-broke" size="s"/>
            <p className="mt-4 text-card-title text-primary">{t("profile.positionHistory.errorTitle")}</p>
            <p className="mt-1 text-body text-secondary">{t("profile.positionHistory.errorText")}</p>
            <Button type="button" variant="secondary" className="mt-4" onClick={() => void refetch()}>
              {t("profile.positionHistory.retry")}
            </Button>
          </div>
        ) : !data ? (
          <div role="status" aria-label={t("profile.positionHistory.loading")}>
            <Skeleton className="mt-2 h-3.5 w-60"/>
            <ol className="mt-8">
              {LOADING_WIDTHS.map((widths, i) => (
                <Stop key={i} first={i === 0} last={i === LOADING_WIDTHS.length - 1} loading>
                  <Skeleton className={cn("mt-1 h-3.5", widths[0])}/>
                  <Skeleton className={cn("mt-2.5 h-3", widths[1])}/>
                  <Skeleton className={cn("mt-2.5 h-3", widths[2])}/>
                </Stop>
              ))}
            </ol>
          </div>
        ) : (
          <>
            {since && (
              <DialogDescription className="mt-1 shrink-0 [overflow-wrap:anywhere]">
                {duration
                  ? t("profile.positionHistory.sinceFor", { ...since, duration })
                  : t("profile.positionHistory.since", since)}
              </DialogDescription>
            )}
            {/* The last lines fade out where the list goes on; the padding lets its end scroll clear of the fade. */}
            <div
              tabIndex={0}
              className="mt-7 min-h-0 flex-1 overflow-y-auto pb-6 outline-none [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)]"
            >
              <ol>
                {data.changes.map((c, i) => (
                  <Stop key={i} first={i === 0} last={false}>{change(c)}</Stop>
                ))}
                <Stop first={data.changes.length === 0} last>
                  <b className="block text-record font-medium text-primary">{t("profile.positionHistory.started")}</b>
                  {data.startedOn && <span className="block text-label font-normal text-secondary">{date(data.startedOn)}</span>}
                  {data.startValues.length > 0 && (
                    <span className="mt-1 block text-body text-primary [overflow-wrap:anywhere]">{together(data.startValues)}</span>
                  )}
                </Stop>
              </ol>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
