"use client";

import { firstWordOf } from "@/models/user/personName";
import { saveBlob } from "@/lib/saveBlob";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import {
  Calendar03Icon,
  CheckmarkCircle02Icon,
  HourglassIcon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import BackLink from "@/components/layout/BackLink";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatusHero, StatusHeroAvatar, StatusHeroDateTile, StatusHeroTile } from "@/components/ui/StatusHero";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { showActionError } from "@/lib/errors/errorToast";
import { useDisplayLocale, useShortDates, useTimeFormatter } from "@/lib/date";
import { TRIAL_ASK_DAYS, type TrialView } from "@/models/demo";
import { dismissTrialGrantAction } from "../actions/trialActions";
import { demoQueryKeys, useTrial } from "../hooks";
import { AskWindow, type AskView } from "./AskWindow";
import { PersonCard } from "./PersonCard";
import { TipCards } from "./TipCards";
import { TrialCard } from "./TrialCard";
import { callIcs, callMinutes, isoDayIn, videoKind } from "./trialFormat";
import { initialsOf } from "@/models/user/personName";

const ASK_VIEWS: readonly AskView[] = ["call", "note"];

function Header() {
  const t = useTranslations("demo.trial.page");
  const tNav = useTranslations("navigation");
  return (
    <header className="flex flex-col gap-3">
      <BackLink parent={{ href: "/settings", label: tNav("menu.settings") }} />
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <h1 className="text-page-title-lg">{t("title")}</h1>
        <StatusBadge status="info" icon={HourglassIcon} label={t("pill")} />
      </div>
    </header>
  );
}

function Loading() {
  const t = useTranslations("demo.trial.page");
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label={t("loading")}>
      <Skeleton className="h-38 w-full rounded-panel" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-56 w-full rounded-card" />
        <Skeleton className="h-56 w-full rounded-card" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-44 w-full rounded-card" />
        <Skeleton className="h-44 w-full rounded-card" />
        <Skeleton className="h-44 w-full rounded-card" />
      </div>
    </div>
  );
}

/** The top block's state: what was given beats what is booked, which beats what was written, which beats the clock. */
function Hero({ view, email, onAsk }: { view: TrialView; email: string; onAsk: (initial: AskView) => void }) {
  const t = useTranslations("demo.trial.hero");
  const tWindow = useTranslations("demo.trial.window");
  const dates = useShortDates();
  const time = useTimeFormatter();
  const locale = useDisplayLocale();
  const queryClient = useQueryClient();
  const [dismissing, setDismissing] = useState(false);

  const endDate = view.endsAt ? dates.date(isoDayIn(view.endsAt), { weekday: true }) : "";
  const tile = <StatusHeroTile value={String(view.daysLeft)} label={t("daysLeft", { days: view.daysLeft })} tone="accent" />;
  const askButton = (
    <Button type="button" onClick={() => onAsk("call")}>{t("ask")}</Button>
  );

  if (view.grant) {
    const grant = view.grant;
    const what = grant.days > 0 && grant.credits > 0 ? "both" : grant.days > 0 ? "days" : "credits";
    const gotIt = async () => {
      setDismissing(true);
      try {
        const result = await dismissTrialGrantAction(grant.id);
        if (result.status !== ActionStatus.SUCCESS) {
          showActionError(result);
          return;
        }
        queryClient.setQueryData(demoQueryKeys.trial, result.data ?? null);
      } finally {
        setDismissing(false);
      }
    };
    return (
      <StatusHero
        tone="approved"
        media={
          <StatusHeroTile
            value={`+${what === "credits" ? grant.credits : grant.days}`}
            label={t("grantTile", { what, days: grant.days })}
            tone="approved"
          />
        }
        eyebrow={{ icon: CheckmarkCircle02Icon, text: t("grantEyebrow", { date: dates.date(isoDayIn(grant.grantedAt), { weekday: true }) }) }}
        title={t("grantTitle", { what, days: grant.days, credits: grant.credits })}
        line={t("grantLine", { date: endDate })}
        actions={
          <Button type="button" onClick={gotIt} disabled={dismissing}>
            {t("gotIt")}
          </Button>
        }
      />
    );
  }

  const call = view.ask?.call ?? null;
  if (call) {
    const zone = call.timeZone ?? undefined;
    const day = isoDayIn(call.startsAt, zone);
    const minutes = callMinutes(call);
    const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: zone }).format(new Date(call.startsAt));
    const dayNumber = new Intl.DateTimeFormat(locale, { day: "numeric", timeZone: zone }).format(new Date(call.startsAt));
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: zone }).format(new Date(call.startsAt));
    const at = time(call.startsAt, { timeZone: zone });
    const addToCalendar = () =>
      saveBlob(new Blob([callIcs(call, tWindow("icsTitle", { minutes, name: firstWordOf(view.person.name) }), view.ask?.id ?? "call")], { type: "text/calendar" }), "noddo-call.ics");
    return (
      <StatusHero
        tone="accent"
        media={
          <StatusHeroDateTile
            month={month.replace(/\.$/, "").toLocaleUpperCase(locale)}
            day={dayNumber}
            caption={`${weekday.replace(/\.$/, "")} · ${at}`}
          />
        }
        eyebrow={{ icon: Calendar03Icon, text: t("callEyebrow") }}
        title={t("callTitle", { date: dates.date(day, { weekday: true }), time: at })}
        line={t("callLine", { minutes, video: videoKind(call.meetingUrl) })}
        actions={
          <>
            <Button type="button" onClick={addToCalendar}>{t("addToCalendar")}</Button>
            {call.rescheduleUrl && (
              <Button variant="ghost" asChild>
                <a href={call.rescheduleUrl} target="_blank" rel="noopener noreferrer">
                  {t("reschedule")}
                </a>
              </Button>
            )}
          </>
        }
      />
    );
  }

  const ask = view.ask;
  if (ask?.note) {
    return (
      <StatusHero
        tone="accent"
        media={
          <StatusHeroAvatar
            name={view.person.name}
            initials={initialsOf(view.person.name)}
            avatarUrl={view.person.avatarUrl}
            badge={Mail01Icon}
          />
        }
        eyebrow={{
          icon: Mail01Icon,
          text: t("noteEyebrow", { date: ask.noteSentAt ? dates.date(isoDayIn(ask.noteSentAt), { weekday: true }) : "" }),
        }}
        title={t("noteTitle", { name: firstWordOf(view.person.name) })}
        line={t("noteLine", { email: ask.requestedByEmail ?? email })}
        extra={
          <blockquote className="rounded-tint bg-card px-4 py-3 text-body whitespace-pre-line break-words text-secondary">
            {ask.note}
          </blockquote>
        }
        actions={
          view.booking ? (
            <Button type="button" variant="secondary" onClick={() => onAsk("call")}>
              <Icon icon={Calendar03Icon} size="sm" />
              {t("bookInstead")}
            </Button>
          ) : undefined
        }
      />
    );
  }

  if (view.status === "READ_ONLY") {
    return <StatusHero tone="accent" media={tile} title={t("endedTitle", { date: endDate })} line={t("endedLine")} actions={askButton} />;
  }

  if (view.daysLeft <= TRIAL_ASK_DAYS) {
    return <StatusHero tone="accent" media={tile} title={t("actTitle", { date: endDate })} line={t("actLine")} actions={askButton} />;
  }

  return (
    <StatusHero
      tone="neutral"
      media={<StatusHeroTile value={String(view.daysLeft)} label={t("daysLeft", { days: view.daysLeft })} tone="neutral" />}
      title={t("calmTitle", { date: endDate })}
      line={t("calmLine")}
    />
  );
}

/**
 * Settings › Subscription during the trial: one layout for every state — the top block says where the trial stands,
 * the trial card and the person card below it, then the things to try. `?ask=call|note` opens the asking window, which
 * is how the banner's link arrives.
 */
export function SubscriptionContainer({ view: initialView }: { view?: TrialView | null } = {}) {
  const trial = useTrial(true);
  const view = trial.data ?? initialView ?? null;
  const { user } = useCurrentUser();
  const email = user?.email ?? "";
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [asking, setAsking] = useState<AskView | null>(null);
  const { refetch } = trial;
  const refresh = useCallback(() => void refetch(), [refetch]);

  const requested = params.get("ask");
  useEffect(() => {
    if (!requested || !view) return;
    if ((ASK_VIEWS as readonly string[]).includes(requested) && !view.ask?.call) setAsking(requested as AskView);
    router.replace(pathname, { scroll: false });
  }, [requested, view, router, pathname]);

  if (trial.error && !view) {
    return (
      <div className="flex max-w-240 flex-col gap-7">
        <Header />
        <ErrorState error={trial.error} onRetry={refresh} />
      </div>
    );
  }
  if (!view) {
    return (
      <div className="flex max-w-240 flex-col gap-7">
        <Header />
        <Loading />
      </div>
    );
  }

  const heroShowsDays = !view.grant && !view.ask?.call && !view.ask?.note;
  const callBooked = Boolean(view.ask?.call);

  return (
    <div className="flex max-w-240 flex-col gap-7">
      <Header />
      <div className="flex flex-col gap-6">
        <Hero view={view} email={email} onAsk={setAsking} />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr]">
          <TrialCard view={view} showDaysLeft={!heroShowsDays} grant={view.grant} />
          <PersonCard
            person={view.person}
            callBooked={callBooked}
            onWrite={() => setAsking("note")}
            onBook={view.booking && !callBooked ? () => setAsking("call") : null}
          />
        </div>
      </div>
      <div className="mt-7">
        <TipCards />
      </div>
      {asking && (
        <AskWindow view={view} initial={asking} email={email} onClose={() => setAsking(null)} refresh={refresh} />
      )}
    </div>
  );
}
