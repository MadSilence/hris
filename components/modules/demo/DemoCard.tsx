"use client";

import { firstWordOf } from "@/models/user/personName";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowRight01Icon, Clock01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/desact/sidebar";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { useCompanyState, useTrial } from "@/components/modules/demo/hooks";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { TRIAL_ASK_DAYS, type TrialView } from "@/models/demo";
import { isoDayIn } from "./trial/trialFormat";

export const GO_LIVE_HREF = "/settings/admin/subscription";

/** The trial's last days, for whoever may manage billing: when it ends, and what became of asking for more. */
const useTrialText = () => {
  const t = useTranslations("demo.trial.banner");
  const dates = useShortDates();
  const time = useTimeFormatter();
  return (view: TrialView) => {
    const days = view.daysLeft;
    const date = view.endsAt ? dates.date(isoDayIn(view.endsAt), { weekday: true }) : "";
    const call = view.ask?.call ?? null;
    if (call) {
      return t("endsCall", {
        days,
        date,
        callDate: dates.date(isoDayIn(call.startsAt, call.timeZone), { weekday: true }),
        callTime: time(call.startsAt, { timeZone: call.timeZone ?? undefined }),
      });
    }
    return view.ask?.note ? t("endsNote", { days, date, name: firstWordOf(view.person.name) }) : t("ends", { days, date });
  };
};

/**
 * The company's state at the foot of the sidebar: a demo says so to everybody, and the days left of its trial to
 * whoever may go live; a company
 * whose trial ended says it is read-only; while going live, its progress. The way on is offered only to whoever may go
 * live (`SETTINGS.BILLING` MANAGE), and so are the trial's last days outside a demo. A live company shows nothing. Folded,
 * the icon alone stays, with the words in its tooltip.
 */
export function DemoCard() {
  const t = useTranslations("demo.banner");
  const tTrial = useTranslations("demo.trial.banner");
  const trialText = useTrialText();
  const { state: sidebar } = useSidebar();
  const { access, loading: accessLoading } = useAccess();
  const { data: state } = useCompanyState();
  const mayGoLive = canAccess({ access, resource: "SETTINGS.BILLING", action: "MANAGE" });
  const trialing = state?.status === "TRIALING" && !state.goLive;
  const { data: trial, isLoading: trialLoading } = useTrial(Boolean(mayGoLive && trialing));
  if (!state) return null;

  // In the trial's last days the count gives way to the trial's own sentence: nothing shows until that is known, so one
  // never flashes before the other.
  const askDays = trialing && (state.trialDaysLeft === null || state.trialDaysLeft <= TRIAL_ASK_DAYS);
  if (askDays && (accessLoading || (mayGoLive && trialLoading))) return null;

  const ending = mayGoLive && trialing && trial?.status === "TRIALING" && trial.daysLeft <= TRIAL_ASK_DAYS ? trial : null;
  const goLive = state.goLive;

  let icon = Rocket01Icon;
  let text: string | null = null;
  let under: string | null = null;
  let links: { href: string; label: string }[] = [{ href: GO_LIVE_HREF, label: t("goLive") }];
  const open = [{ href: GO_LIVE_HREF, label: t("open") }];
  if (goLive === "REQUESTED") {
    text = t("requested");
    links = open;
  } else if (goLive === "ACTIVATED" || goLive === "RUNNING") {
    text = t("running");
    links = open;
  } else if (goLive === "FAILED") {
    text = t("failed");
    icon = Alert02Icon;
    links = open;
  } else if (goLive === "DONE") {
    text = null;
  } else if (state.status === "READ_ONLY") {
    text = t("readOnly");
    icon = Alert02Icon;
  } else {
    const asked = Boolean(ending?.ask?.call || ending?.ask?.note);
    const ask = ending && !asked ? [{ href: `${GO_LIVE_HREF}?ask=call`, label: tTrial("ask") }] : [];
    if (state.isDemo) {
      text = t("demoNoTrial");
      if (ending) under = trialText(ending);
      else if (mayGoLive && trialing && state.trialDaysLeft !== null) under = t("daysLeft", { days: state.trialDaysLeft });
      links = [...links, ...ask];
    } else if (ending) {
      text = trialText(ending);
      icon = Clock01Icon;
      links = ask;
    }
  }
  if (!text) return null;
  if (!mayGoLive) links = [];

  if (sidebar === "collapsed") {
    const words = under ? `${text} ${under}` : text;
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild tooltip={words} className="text-accent-text [&>svg]:text-accent-text">
            {mayGoLive ? (
              <Link href={GO_LIVE_HREF} aria-label={words}>
                <Icon icon={icon} />
              </Link>
            ) : (
              <span role="img" aria-label={words}>
                <Icon icon={icon} />
              </span>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <div role="status" className="flex flex-col gap-2 rounded-popover border border-divider bg-card p-3 text-label font-normal text-primary">
      <div className="flex items-start gap-2">
        <Icon icon={icon} size="sm" className="mt-px shrink-0 text-accent-text" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p>{text}</p>
          {under && <p className="text-tertiary">{under}</p>}
        </div>
      </div>
      {links.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 rounded-control font-medium text-accent-text hover:underline focus-visible:shadow-focus focus-visible:outline-none"
            >
              {link.label}
              <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
