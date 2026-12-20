"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { AiMagicIcon, CalendarCheckIn01Icon, Copy01Icon, Link02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Switch } from "@/components/desact/switch";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  issueCalendarFeedAction,
  rotateCalendarFeedAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/calendarFeedActions";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { showSuccess } from "@/lib/errors/errorToast";
import { PreferenceRow, PreferencesPart, useSaveSetting, useSavedMark } from "./sheet";

type App = "google" | "outlook" | "apple";

const CALENDAR_LINK_QK = ["MY_CALENDAR_LINK"] as const;

const absolute = (path: string) => `${window.location.origin}/api${path}`;

const AppLabel: React.FC<{ app: App; children: React.ReactNode }> = ({ app, children }) => (
  <span className="flex items-center gap-2">
    {/* eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is */}
    <img src={`/brand/calendars/${app}.png`} alt="" width={16} height={16} className="shrink-0" />
    {children}
  </span>
);

/**
 * The person's own time off as a link their calendar app subscribes to. The link is the whole credential — anyone
 * holding it reads what is in it — so it can be reset, which ends the old one. Two switches decide what else the
 * link carries.
 */
export const CalendarPart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const queryClient = useQueryClient();
  const save = useSaveSetting();
  const { show } = useSavedMark();
  const [app, setApp] = React.useState<App>("google");
  const [resetting, setResetting] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [resetError, setResetError] = React.useState<string | null>(null);

  const link = useQuery<string>({
    queryKey: CALENDAR_LINK_QK,
    queryFn: async () => {
      const result = await issueCalendarFeedAction({ kind: CalendarFeedKind.User });
      if (result.status !== ActionStatus.SUCCESS || !result.data) throw new Error(result.errorMessage);
      return absolute(result.data.path);
    },
    staleTime: Infinity,
  });

  const copy = async () => {
    if (!link.data) return;
    await navigator.clipboard?.writeText(link.data);
    show("copied");
  };

  const reset = async () => {
    setBusy(true);
    setResetError(null);
    const result = await rotateCalendarFeedAction({ kind: CalendarFeedKind.User });
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      setResetError(result.errorMessage ?? null);
      return;
    }
    queryClient.setQueryData<string>(CALENDAR_LINK_QK, absolute(result.data.path));
    setResetting(false);
    showSuccess(t("calendar.resetDone"));
  };

  const steps: Record<App, { steps: string[]; note?: string }> = {
    google: { steps: [t("calendar.stepCopy"), t("calendar.googleAdd"), t("calendar.googlePaste")], note: t("calendar.googleNote") },
    outlook: { steps: [t("calendar.stepCopy"), t("calendar.outlookAdd"), t("calendar.outlookPaste")] },
    apple: { steps: [t("calendar.stepCopy"), t("calendar.appleAdd"), t("calendar.applePaste")] },
  };

  return (
    <PreferencesPart icon={CalendarCheckIn01Icon} title={t("parts.calendar")}>
      <div className="pb-2">
        <p className="text-body font-medium text-primary">{t("calendar.lead")}</p>
        <p className="text-label font-normal text-tertiary">{t("calendar.leadHint")}</p>
      </div>
      <PreferenceRow dense htmlFor="pref-calendar-team" label={t("calendar.team")}>
        <Switch
          id="pref-calendar-team"
          checked={settings.calendarTeam ?? true}
          onCheckedChange={(on) => void save({ calendarTeam: on }, { calendarTeam: on }, "calendar")}
        />
      </PreferenceRow>
      <PreferenceRow dense htmlFor="pref-calendar-holidays" label={t("calendar.holidays")}>
        <Switch
          id="pref-calendar-holidays"
          checked={settings.calendarHolidays ?? true}
          onCheckedChange={(on) => void save({ calendarHolidays: on }, { calendarHolidays: on }, "calendar")}
        />
      </PreferenceRow>

      <div className="mt-3 flex items-center gap-3">
        {link.data ? (
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-control border border-field bg-card px-3">
            <Icon icon={Link02Icon} size="sm" className="flex-none text-tertiary" />
            <input
              readOnly
              value={link.data}
              aria-label={t("calendar.link")}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 truncate bg-transparent text-body text-primary outline-none"
            />
          </label>
        ) : (
          <Skeleton className="h-9 flex-1" />
        )}
        <Button type="button" className="gap-1.5" onClick={() => void copy()}>
          <Icon icon={Copy01Icon} size="sm" />
          {t("calendar.copy")}
        </Button>
      </div>
      <p className="mt-2 text-label font-normal text-tertiary">
        {t("calendar.anyone")}{" "}
        <button type="button" className="font-medium text-accent-text hover:underline" onClick={() => setResetting(true)}>
          {t("calendar.reset")}
        </button>
      </p>

      <div className="mt-4 rounded-tint bg-accent-subtle px-6 pt-5 pb-5.5">
        <SegmentedControl<App>
          aria-label={t("calendar.apps")}
          fill={false}
          value={app}
          onChange={setApp}
          options={[
            { value: "google", label: <AppLabel app="google">{t("calendar.google")}</AppLabel> },
            { value: "outlook", label: <AppLabel app="outlook">{t("calendar.outlook")}</AppLabel> },
            { value: "apple", label: <AppLabel app="apple">{t("calendar.apple")}</AppLabel> },
          ]}
        />
        <ol className="mt-4 flex flex-col gap-3.5">
          {steps[app].steps.map((text, index) => (
            <li key={text} className="flex items-start gap-2.5 text-body text-primary">
              <span className="flex size-5 flex-none items-center justify-center rounded-pill bg-accent text-step-mark text-on-accent">
                {index + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
        {steps[app].note && <p className="mt-2 ps-7.5 text-label font-normal text-tertiary">{steps[app].note}</p>}
        <p className="mt-4 flex items-start gap-2.5 border-t border-divider pt-4 text-label font-normal text-secondary">
          <Icon icon={AiMagicIcon} size="sm" className="mt-0.5 flex-none text-accent-text" />
          <span>{t.rich("calendar.aiTip", { b: (chunks) => <strong className="font-medium text-primary">{chunks}</strong> })}</span>
        </p>
      </div>

      <ConfirmActionModal
        isOpen={resetting}
        title={t("calendar.resetTitle")}
        description={t("calendar.resetBody")}
        confirmLabel={t("calendar.reset")}
        destructive
        isLoading={busy}
        errorMessage={resetError}
        onConfirmAction={reset}
        onCancelAction={() => {
          setResetting(false);
          setResetError(null);
        }}
      />
    </PreferencesPart>
  );
};
