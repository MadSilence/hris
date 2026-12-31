"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar03Icon, CheckmarkCircle02Icon, Clock01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { StatusHero, StatusHeroAvatar, StatusHeroDateTile, StatusHeroIconTile, StatusHeroTile } from "@/components/ui/StatusHero";
import { useDisplayLocale, useShortDates, useTimeFormatter } from "@/lib/date";
import { showActionError } from "@/lib/errors/errorToast";
import { saveBlob } from "@/lib/saveBlob";
import { TRIAL_ASK_DAYS, type TrialView } from "@/models/demo";
import { firstWordOf, initialsOf } from "@/models/user/personName";
import { dismissTrialGrantAction } from "../actions/trialActions";
import { demoQueryKeys } from "../hooks";
import type { AskView } from "./AskWindow";
import { HERO_CARD } from "./heroCard";
import { callIcs, callMinutes, isoDayIn, videoKind } from "./trialFormat";

/** The top block's state: what was given beats what is booked, which beats what was written, which beats the clock. */
export function TrialHero({ view, email, onAsk }: { view: TrialView; email: string; onAsk: (initial: AskView) => void }) {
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
        className={HERO_CARD}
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
          <Button type="button" variant="secondary" onClick={gotIt} disabled={dismissing}>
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
        className={HERO_CARD}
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
            <Button type="button" variant="secondary" onClick={addToCalendar}>
              <Icon icon={Calendar03Icon} size="sm" />
              {t("addToCalendar")}
            </Button>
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
        className={HERO_CARD}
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
          <blockquote className="rounded-tint bg-card px-3.5 py-3 text-body whitespace-pre-line break-words text-secondary">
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
    return <StatusHero className={HERO_CARD} tone="accent" media={<StatusHeroIconTile icon={Clock01Icon} />} title={t("endedTitle", { date: endDate })} line={t("endedLine")} actions={askButton} />;
  }

  if (view.daysLeft <= TRIAL_ASK_DAYS) {
    return <StatusHero className={HERO_CARD} tone="accent" media={tile} title={t("actTitle", { date: endDate })} line={t("actLine")} actions={askButton} />;
  }

  return (
    <StatusHero
      className={HERO_CARD}
      tone="neutral"
      media={<StatusHeroTile value={String(view.daysLeft)} label={t("daysLeft", { days: view.daysLeft })} tone="accent" />}
      title={t("calmTitle", { date: endDate })}
      line={t("calmLine")}
    />
  );
}
