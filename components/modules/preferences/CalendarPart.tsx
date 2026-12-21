"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, CalendarCheckIn01Icon, Copy01Icon, Link02Icon, Refresh01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Switch } from "@/components/desact/switch";
import { useCalendarFeedLink } from "@/components/modules/calendarFeeds/hooks/useCalendarFeedLink";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";
import { InlineAlert } from "@/components/desact/alert";
import { FormError } from "@/components/feedback/FormError";
import { PreferenceRow, PreferencesPart, useSaveSetting, useSavedMark } from "./sheet";

type App = "google" | "outlook" | "apple";

const AppLabel: React.FC<{ app: App; children: React.ReactNode }> = ({ app, children }) => (
  <span className="flex items-center gap-2">
    {/* eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is */}
    <img src={`/brand/calendars/${app}.png`} alt="" width={16} height={16} className="shrink-0" />
    {children}
  </span>
);

/**
 * The person's own time off as a link their calendar app subscribes to. The link is the whole credential — anyone
 * holding it reads what is in it — and only its hash is kept: it is shown once, when it is made, and a new one ends
 * the old. Two switches decide what else the link carries.
 */
export const CalendarPart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const tCommon = useTranslations("common");
  const save = useSaveSetting();
  const { show } = useSavedMark();
  const formatDate = useDateFormatter();
  const [app, setApp] = React.useState<App>("google");
  const [replacing, setReplacing] = React.useState(false);
  const link = useCalendarFeedLink({ kind: CalendarFeedKind.User });

  const copy = async () => {
    if (!link.url) return;
    await navigator.clipboard?.writeText(link.url);
    show("copied");
  };

  const create = async () => {
    try {
      await link.create();
    } catch {
      // The refusal is the mutation's error, shown in place of the link.
    }
  };

  const replace = async () => {
    try {
      await link.replace();
      setReplacing(false);
      showSuccess(t("calendar.resetDone"));
    } catch {
      // The dialog stays open and shows the refusal.
    }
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
        {link.feeds.isError ? (
          <InlineAlert
            tone="declined"
            className="min-w-0 flex-1"
            action={
              <Button type="button" variant="secondary" size="sm" onClick={() => void link.feeds.refetch()}>
                {tCommon("actions.retry")}
              </Button>
            }
          >
            {t("calendar.linkFailed", { reason: messageForError(link.feeds.error) })}
          </InlineAlert>
        ) : link.url ? (
          <>
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-control border border-field bg-card px-3">
              <Icon icon={Link02Icon} size="sm" className="flex-none text-tertiary" />
              <input
                readOnly
                value={link.url}
                aria-label={t("calendar.link")}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 truncate bg-transparent text-body text-primary outline-none"
              />
            </label>
            <Button type="button" className="gap-1.5" onClick={() => void copy()}>
              <Icon icon={Copy01Icon} size="sm" />
              {t("calendar.copy")}
            </Button>
          </>
        ) : link.feeds.isLoading ? (
          <Skeleton className="h-9 flex-1" />
        ) : link.existing ? (
          <>
            <p className="min-w-0 flex-1 text-body text-secondary">
              {link.existing.createdAt
                ? t("calendar.exists", { date: formatDate(link.existing.createdAt, { style: "medium" }) })
                : t("calendar.existsUndated")}
            </p>
            <Button type="button" variant="secondary" className="gap-1.5" onClick={() => setReplacing(true)}>
              <Icon icon={Refresh01Icon} size="sm" />
              {t("calendar.newLink")}
            </Button>
          </>
        ) : (
          <Button
            type="button"
            className="gap-1.5"
            disabled={link.isPending}
            loading={link.isPending}
            loadingLabel={tCommon("states.loading")}
            onClick={() => void create()}
          >
            <Icon icon={Link02Icon} size="sm" />
            {t("calendar.getLink")}
          </Button>
        )}
      </div>
      {link.error && !replacing ? <FormError message={messageForError(link.error)} className="mt-2" /> : null}
      <p className="mt-2 text-label font-normal text-tertiary">
        {link.url ? t("calendar.shownOnce") : t("calendar.anyone")}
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
        isOpen={replacing}
        title={t("calendar.resetTitle")}
        description={t("calendar.resetBody")}
        confirmLabel={t("calendar.newLink")}
        destructive
        isLoading={link.isPending}
        errorMessage={link.error ? messageForError(link.error) : null}
        onConfirmAction={replace}
        onCancelAction={() => {
          setReplacing(false);
          link.forget();
        }}
      />
    </PreferencesPart>
  );
};
