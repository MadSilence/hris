"use client";

import { FC, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar03Icon, TaskDone01Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useWaitingOnMe } from "@/components/modules/notifications/hooks/useWaitingOnMe";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useMyReviews } from "@/components/modules/reviews/hooks";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { useShortDates } from "@/lib/date";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";
import { useInvalidateLeaveAnswer } from "@/components/modules/timeOff/lib/useInvalidateLeaveAnswer";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { isOverdueRequest } from "@/components/modules/timeOff/lib/overdue";

const NOT_NOW_KEY = "hris:waitingOnYou:notNow";

type Common = { id: string; sortKey: string; module: string; icon: IconSvgElement; details: string };
type Strip =
  | (Common & { kind: "decision"; requestId: string; version?: number | null; approvedText: string; overdue: boolean })
  | (Common & { kind: "input"; href: string });

const noSubscribe = () => () => {};
const readNotNow = (): string[] => {
  try {
    return JSON.parse(window.sessionStorage.getItem(NOT_NOW_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
};

/**
 * "Waiting on you" above the profile's tabs: one strip with the oldest thing this reader has to decide about this
 * person, and the count of all of them; acting on it brings up the next. "Not now" hides an item for the session;
 * Approve is held on the server with Undo (the server leaves a held request out of the list).
 */
export const WaitingOnYou: FC<{ userId: string; firstName: string }> = ({ userId, firstName }) => {
  const t = useTranslations("organization");
  const tLeave = useTranslations("leave");
  const { format: formatDayAmount } = useDayAmount();
  const shortDates = useShortDates();
  const spanText = useLeaveSpanText();
  // The one list of what waits on the reader, narrowed to this person — Home and the inbox read the same list.
  const { data: waiting } = useWaitingOnMe();
  const awaiting = waiting?.requests;
  const { data: policies } = useTimeOffPolicies();
  const { data: myReviews } = useMyReviews();
  const invalidateLeave = useInvalidateLeaveAnswer();
  const today = useCompanyToday();

  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [hidden, setHidden] = useState<string[]>(() => (typeof window === "undefined" ? [] : readNotNow()));
  /** Approved and on its way — gone at once; it stays gone once the list is read again, or comes back if refused. */
  const [sending, setSending] = useState<string[]>([]);

  const strips = useMemo<Strip[]>(() => {
    const policyName = new Map((policies ?? []).map((p) => [p.id, p.name]));
    const decisions: Strip[] = (awaiting ?? [])
      .filter((r) => r.userId === userId && r.status === TimeOffRequestStatus.Pending)
      .map((r) => {
        const range = spanText(spanOf(r), { weekday: true });
        return {
          kind: "decision" as const,
          id: `timeoff:${r.id}`,
          // The oldest decision first.
          sortKey: `0:${r.createdAt}`,
          requestId: r.id,
          version: r.version,
          overdue: isOverdueRequest(r, today),
          module: t("profile.waiting.moduleTimeOff"),
          icon: Calendar03Icon,
          details: t("profile.waiting.timeOff", {
            name: firstName,
            range,
            policy: policyName.get(r.policyId) ?? "",
            amount: formatDayAmount(r.requestedAmount),
            count: r.requestedAmount,
          }),
          // Not "{name}'s off": an approval may be one step of a chain, and the request still waits on the next.
          approvedText: t("profile.waiting.approved"),
        };
      });
    const inputs: Strip[] = (myReviews?.toWrite ?? [])
      .filter((a) => a.subject.userId === userId && !a.submittedAt)
      .map((a) => ({
        kind: "input" as const,
        id: `review:${a.id}`,
        // Then the nearest deadline.
        sortKey: `1:${a.dueOn ?? "9999-12-31"}`,
        href: `/reviews/write/${a.id}`,
        module: t("profile.waiting.moduleReview"),
        icon: TaskDone01Icon,
        details: a.dueOn
          ? t("profile.waiting.review", { name: firstName, cycle: a.cycleName, due: shortDates.date(a.dueOn, { weekday: true }) })
          : t("profile.waiting.reviewNoDue", { name: firstName, cycle: a.cycleName }),
      }));
    return [...decisions, ...inputs].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [awaiting, policies, myReviews, userId, firstName, shortDates, spanText, t, formatDayAmount, today]);

  const open = strips.filter((s) => !hidden.includes(s.id) && !sending.includes(s.id));
  const strip = open[0];
  const asked = useLeaveRequestContext(strip?.kind === "decision" ? strip.requestId : null, { staleTime: 30_000 });
  const short = asked.data?.shortBalance === true;
  if (!inBrowser || !strip) return null;

  const notNow = (id: string) => {
    const next = [...hidden, id];
    setHidden(next);
    try {
      window.sessionStorage.setItem(NOT_NOW_KEY, JSON.stringify(next));
    } catch {
      // A private window without storage: the strip just comes back on the next render of the page.
    }
  };

  const holdApproval = (strip: Extract<Strip, { kind: "decision" }>) => {
    setSending((now) => [...now, strip.id]);
    void holdWithUndo({
      kind: "TIME_OFF_APPROVE",
      targetId: strip.requestId,
      payload: { version: strip.version, acceptShortBalance: short },
      message: strip.approvedText,
      invalidate: invalidateLeave,
    }).finally(() => setSending((now) => now.filter((id) => id !== strip.id)));
  };

  return (
    <section
      aria-labelledby="waiting-on-you-head"
      className="flex h-11 items-center gap-3 rounded-tint bg-accent-subtle pr-1.5 pl-3.5 text-body"
    >
      <h2 id="waiting-on-you-head" className="flex shrink-0 items-center gap-1.5 text-label font-semibold text-accent">
        {t("profile.waiting.head")}
        <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-pill bg-accent px-1 text-hint font-semibold tabular-nums text-on-accent">
          {open.length}
        </span>
      </h2>
      <span aria-hidden className="h-5 w-px shrink-0 bg-accent-muted" />
      <Icon icon={strip.icon} size="sm" className="shrink-0 text-accent" />
      <p className="min-w-0 flex-1 truncate text-primary">
        <span className="font-semibold">{strip.module}</span>
        {strip.kind === "decision" && strip.overdue ? (
          <span className="font-medium text-status-declined-text">{" · "}{tLeave("status.overdue")}</span>
        ) : null}
        {" · "}{strip.details}
      </p>
      <span className="flex shrink-0 items-center gap-1">
        <Button type="button" variant="ghost" size="sm" className="text-secondary" onClick={() => notNow(strip.id)}>
          {t("profile.waiting.notNow")}
        </Button>
        {strip.kind === "decision" ? (
          <Button type="button" variant="approve" size="sm" onClick={() => holdApproval(strip)}>
            {short ? t("profile.waiting.approveAnyway") : t("profile.waiting.approve")}
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href={strip.href} className="no-underline">{t("profile.waiting.giveInput")}</Link>
          </Button>
        )}
      </span>
    </section>
  );
};
