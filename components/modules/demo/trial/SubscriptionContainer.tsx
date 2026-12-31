"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { SettingsLoadError, SettingsPage, SettingsSheet, SettingsSheetSkeleton } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { isLive, type SubscriptionStatus } from "@/models/demo";
import { GoLiveSection } from "../GoLiveSection";
import { useCompanyState, useGoLiveStatus, useInvalidateDemo, useTrial } from "../hooks";
import { AskWindow, type AskView } from "./AskWindow";
import { GoLiveHero, LiveHero } from "./GoLiveHero";
import { HelpSection } from "./HelpSection";
import { TrialHero } from "./TrialHero";
import { UsageSection } from "./UsageSection";

const ASK_VIEWS: readonly AskView[] = ["call", "note"];

/**
 * Settings › Subscription: the top block says where the company stands — its trial, going live, live — and one sheet
 * under it holds what there is to do. `?ask=call|note` opens the asking window, which is how the banner's link arrives.
 */
export function SubscriptionContainer() {
  const t = useTranslations("demo.trial.page");
  const state = useCompanyState();
  const goLive = useGoLiveStatus();
  const trial = useTrial(true);
  const invalidate = useInvalidateDemo();
  const { user } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [asking, setAsking] = useState<AskView | null>(null);
  const { refetch } = trial;
  const refresh = useCallback(() => void refetch(), [refetch]);

  const view = trial.data ?? null;
  const requested = params.get("ask");
  useEffect(() => {
    if (!requested || !view) return;
    if ((ASK_VIEWS as readonly string[]).includes(requested) && !view.ask?.call) setAsking(requested as AskView);
    router.replace(pathname, { scroll: false });
  }, [requested, view, router, pathname]);

  const asked = goLive.data?.status;
  useEffect(() => {
    // The banner and the menu read the state; refresh them when the run ends.
    if (asked === "DONE") void invalidate();
  }, [asked]); // eslint-disable-line react-hooks/exhaustive-deps

  const failed = [state, goLive, trial].find((query) => query.error && query.data === undefined);
  if (failed) return <SettingsLoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  if (!state.data || goLive.data === undefined || trial.data === undefined) {
    return (
      <SettingsPage title={t("title")}>
        <div className="flex flex-col gap-7">
          <span className="shimmer mx-auto h-[158px] w-full max-w-[920px] rounded-report bg-mist" />
          <SettingsSheetSkeleton sections={[1, 1, 1]} />
        </div>
      </SettingsPage>
    );
  }

  const live = isLive(state.data.status);
  const running = goLive.data && goLive.data.status !== "DONE" ? goLive.data : null;
  // Asked for and not yet activated, the trial goes on; after that nothing of it is left to count.
  const inTrial = !live && view !== null && (!running || running.status === "REQUESTED");
  const mayGoLive = !goLive.data && (!live || state.data.isDemo);
  const callBooked = Boolean(view?.ask?.call);

  return (
    <SettingsPage title={t("title")} after={<Pill status={state.data.status} />}>
      <div className="flex flex-col gap-7">
        {running ? (
          <GoLiveHero status={running} onWrite={view && (() => setAsking("note"))} />
        ) : live ? (
          <LiveHero canBook={Boolean(view?.booking)} />
        ) : (
          view && <TrialHero view={view} email={user?.email ?? ""} onAsk={setAsking} />
        )}
        {(mayGoLive || view) && (
          <SettingsSheet>
            {mayGoLive && <GoLiveSection />}
            {inTrial && <UsageSection view={view} />}
            {view && (
              <HelpSection
                person={view.person}
                callBooked={callBooked}
                onWrite={() => setAsking("note")}
                onBook={view.booking && !callBooked ? () => setAsking("call") : null}
              />
            )}
          </SettingsSheet>
        )}
      </div>
      {asking && view && (
        <AskWindow view={view} initial={asking} email={user?.email ?? ""} onClose={() => setAsking(null)} refresh={refresh} />
      )}
    </SettingsPage>
  );
}

const Pill: React.FC<{ status: SubscriptionStatus }> = ({ status }) => {
  const t = useTranslations("demo.trial.page");
  const live = isLive(status);
  const ended = status === "READ_ONLY";
  return (
    <span
      className={cn(
        "inline-flex h-[21px] shrink-0 items-center rounded-pill px-2.5 text-hint font-medium",
        live ? "bg-status-approved-bg text-status-approved-text" : ended ? "bg-mist text-secondary" : "bg-accent-muted text-accent-text",
      )}
    >
      {live ? t("active") : ended ? t("ended") : t("pill")}
    </span>
  );
};
