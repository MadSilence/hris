"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, Clock01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { useCompanyState, useTrial } from "@/components/modules/demo/hooks";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { TRIAL_ASK_DAYS, type TrialView } from "@/models/demo";
import { firstName, isoDayIn } from "./trial/trialFormat";

export const GO_LIVE_HREF = "/settings/admin/subscription";

/**
 * The trial's last days, for an admin who may manage billing: when it ends, and the way to ask for more — or, once
 * asked, what is waiting. Neutral, never an alarm.
 */
function TrialBanner({ view }: { view: TrialView }) {
  const t = useTranslations("demo.trial.banner");
  const dates = useShortDates();
  const time = useTimeFormatter();
  const days = view.daysLeft;
  const date = view.endsAt ? dates.date(isoDayIn(view.endsAt), { weekday: true }) : "";
  const call = view.ask?.call ?? null;
  const note = view.ask?.note ?? null;

  const text = call
    ? t("endsCall", {
        days,
        date,
        callDate: dates.date(isoDayIn(call.startsAt, call.timeZone), { weekday: true }),
        callTime: time(call.startsAt, { timeZone: call.timeZone ?? undefined }),
      })
    : note
      ? t("endsNote", { days, date, name: firstName(view.person.name) })
      : t("ends", { days, date });

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b border-divider bg-mist py-3 pr-4 pl-5 text-body text-primary"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Icon icon={Clock01Icon} className="shrink-0 text-tertiary" />
        <span className="min-w-0">{text}</span>
      </div>
      {!call && !note && (
        <Link
          href={`${GO_LIVE_HREF}?ask=call`}
          className="shrink-0 rounded-control text-body font-medium text-accent hover:underline focus-visible:shadow-focus focus-visible:outline-none"
        >
          {t("ask")}
        </Link>
      )}
    </div>
  );
}

/**
 * The company's state on every page: a demo says so and offers *Go live*; a company whose trial ended says it is
 * read-only; while going live, its progress. The trial itself shows only to an admin who may manage billing, and only
 * in its last days — everyone else sees nothing of it. Nothing shows for a live company. The button is for whoever may
 * go live (`SETTINGS.BILLING` MANAGE); everyone else sees the same text with no button and no word on whom to ask.
 */
export function DemoBanner() {
  const t = useTranslations("demo.banner");
  const { access, loading: accessLoading } = useAccess();
  const { data: state } = useCompanyState();
  const mayGoLive = canAccess({ access, resource: "SETTINGS.BILLING", action: "MANAGE" });
  const trialing = state?.status === "TRIALING" && !state.goLive;
  const { data: trial, isLoading: trialLoading } = useTrial(Boolean(mayGoLive && trialing));
  if (!state) return null;

  // In the trial's last days the trial's banner may replace the demo's sentence: nothing shows until that is known,
  // so the sentence never flashes before it.
  const askDays = trialing && (state.trialDaysLeft === null || state.trialDaysLeft <= TRIAL_ASK_DAYS);
  if (askDays && (accessLoading || (mayGoLive && trialLoading))) return null;

  if (mayGoLive && trialing && trial && trial.status === "TRIALING" && trial.daysLeft <= TRIAL_ASK_DAYS) {
    return <TrialBanner view={trial} />;
  }

  const goLive = state.goLive;
  let text: string | null = null;
  let icon = Rocket01Icon;
  let action: "goLive" | "open" | null = "goLive";
  if (goLive === "REQUESTED") {
    text = t("requested");
    action = "open";
  } else if (goLive === "ACTIVATED" || goLive === "RUNNING") {
    text = t("running");
    action = "open";
  } else if (goLive === "FAILED") {
    text = t("failed");
    icon = Alert02Icon;
    action = "open";
  } else if (goLive === "DONE") {
    text = null;
  } else if (state.status === "READ_ONLY") {
    text = t("readOnly");
    icon = Alert02Icon;
  } else if (state.isDemo) {
    text = t("demoNoTrial");
  }
  if (!text) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-4 border-b border-divider bg-mist px-6 py-3 text-body text-primary"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Icon icon={icon} size="sm" className="shrink-0" />
        <span className="min-w-0">{text}</span>
      </div>
      {mayGoLive && action && (
        <Button asChild variant="secondary" size="sm">
          <Link href={GO_LIVE_HREF}>{action === "goLive" ? t("goLive") : t("open")}</Link>
        </Button>
      )}
    </div>
  );
}
