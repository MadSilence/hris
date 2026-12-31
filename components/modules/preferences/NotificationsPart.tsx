"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Notification01Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { Skeleton } from "@/components/desact/skeleton";
import { Switch } from "@/components/desact/switch";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { setNotificationPreferenceAction } from "@/components/modules/notifications/actions/notificationActions";
import { useNotificationPreferences } from "@/components/modules/notifications/hooks/useNotificationPreferences";
import { getNotificationPreferencesQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import type { Messages } from "@/i18n/messages";
import type { NotificationChannel, NotificationPreference } from "@/models/notifications";
import { twelveHourClock, useDateStyle, useDisplayLanguage, useTimeFormatter } from "@/lib/date";
import { PreferenceRow, PreferencesPart, useSaveFailed, useSaveSetting, useSavedMark } from "./sheet";

type AboutKey = keyof Messages["preferences"]["notifications"]["about"];
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

/** The order of the sheet: what asks the person to act first, what only tells them after. */
const ORDER = ["APPROVALS", "TASKS", "DOCUMENTS", "ORG_CHANGES", "POLICIES", "COMPANY_NEWS", "SYSTEM"];
const place = (category: string) => (ORDER.includes(category) ? ORDER.indexOf(category) : ORDER.length);

const GRID = "grid grid-cols-[minmax(0,1fr)_76px_76px] items-center";

/** A category nobody chooses: what always arrives, or what the company decided for everyone. */
const Fixed: React.FC<{ locked?: boolean; children: React.ReactNode }> = ({ locked, children }) => (
  <span className="col-span-2 flex items-center justify-center gap-1.5 text-label font-normal text-tertiary">
    {locked && <Icon icon={SquareLock02Icon} size="sm" />}
    {children}
  </span>
);

/**
 * What noddo tells this person about, in the app and by email, and the hour of the daily email. A category that
 * only ever asks the person to act has no switch: it always arrives. The email of a category is a copy of its line
 * in the app, so switching the app off switches the email off with it.
 */
export const NotificationsPart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const queryClient = useQueryClient();
  const preferences = useNotificationPreferences();
  const save = useSaveSetting();
  const failed = useSaveFailed();
  const { show } = useSavedMark();
  const time = useTimeFormatter();
  const twelve = twelveHourClock({ language: useDisplayLanguage(), dateStyle: useDateStyle() });
  const key = getNotificationPreferencesQueryKey();

  const toggle = async (pref: NotificationPreference, channel: NotificationChannel, enabled: boolean) => {
    const before = queryClient.getQueryData<NotificationPreference[]>(key);
    if (before) {
      queryClient.setQueryData<NotificationPreference[]>(key, before.map((p) =>
        p.category !== pref.category ? p
          : channel === "IN_APP" ? { ...p, enabled, emailEnabled: enabled ? p.emailEnabled : p.emailLocked }
          : { ...p, emailEnabled: enabled, enabled: enabled ? true : p.enabled }));
    }
    const result = await setNotificationPreferenceAction(pref.category, enabled, channel);
    if (result.status === ActionStatus.ERROR) {
      if (before) queryClient.setQueryData<NotificationPreference[]>(key, before);
      failed("notifications", () => void toggle(pref, channel, enabled), result);
      return;
    }
    // The app switched off takes the email with it, on the server too.
    if (channel === "IN_APP" && !enabled && pref.emailAvailable && !pref.emailLocked && pref.emailEnabled) {
      const email = await setNotificationPreferenceAction(pref.category, false, "EMAIL");
      if (email.status === ActionStatus.ERROR) {
        // The app is off by now, the email is not: the server says which, and trying again finishes it.
        void queryClient.invalidateQueries({ queryKey: key });
        failed("notifications", () => void toggle(pref, channel, enabled), email);
        return;
      }
    }
    void queryClient.invalidateQueries({ queryKey: key });
    show("saved");
  };

  /** An email is a copy of a line in the app, so asking for the email asks for the line too. */
  const toggleEmail = async (pref: NotificationPreference, on: boolean) => {
    if (on && !pref.enabled) {
      const line = await setNotificationPreferenceAction(pref.category, true, "IN_APP");
      if (line.status === ActionStatus.ERROR) {
        failed("notifications", () => void toggleEmail(pref, on), line);
        return;
      }
    }
    await toggle(pref, "EMAIL", on);
  };

  const hourLabel = (hour: number) =>
    t("notifications.at", { hour: twelve ? time.ofDay(`${hour}:00`) : `${hour}:00` });

  return (
    <PreferencesPart id="notifications" icon={Notification01Icon} title={t("parts.notifications")}>
      {preferences.isLoading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
        </div>
      ) : preferences.error && !preferences.data ? (
        <ErrorState error={preferences.error} />
      ) : (
        <div>
          <div className={`${GRID} pb-2 text-hint font-medium text-tertiary`}>
            <span />
            <span className="text-center">{t("notifications.inApp")}</span>
            <span className="text-center">{t("notifications.email")}</span>
          </div>
          {[...(preferences.data ?? [])].sort((a, b) => place(a.category) - place(b.category)).map((pref) => (
            <div key={pref.category} className={`${GRID} min-h-14.5 border-t border-divider py-2`}>
              <div className="min-w-0 pe-4">
                <p className="text-body font-medium text-primary">{pref.label}</p>
                {t.has(`notifications.about.${pref.category}` as `notifications.about.${AboutKey}`) && (
                  <p className="text-label font-normal text-tertiary">{t(`notifications.about.${pref.category as AboutKey}`)}</p>
                )}
              </div>
              {pref.mandatory ? (
                <Fixed>{t("notifications.alwaysOn")}</Fixed>
              ) : !pref.canManage ? (
                <Fixed locked>{t("notifications.managed")}</Fixed>
              ) : (
                <>
                  <span className="flex justify-center">
                    <Switch
                      checked={pref.enabled}
                      onCheckedChange={(on) => void toggle(pref, "IN_APP", on)}
                      aria-label={t("notifications.inAppFor", { category: pref.label })}
                    />
                  </span>
                  <span className="flex justify-center">
                    {pref.emailAvailable && !pref.emailLocked ? (
                      <Switch
                        checked={pref.enabled && pref.emailEnabled}
                        onCheckedChange={(on) => void toggleEmail(pref, on)}
                        aria-label={t("notifications.emailFor", { category: pref.label })}
                      />
                    ) : pref.emailLocked ? (
                      <span className="text-label font-normal text-tertiary">{t("notifications.alwaysOn")}</span>
                    ) : null}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-2 border-t border-divider pt-3">
        <PreferenceRow htmlFor="pref-daily-email" label={t("notifications.daily")} hint={t("notifications.dailyHint")}>
          {(settings.dailyEmail ?? true) && (
            <SearchableSelect
              aria-label={t("notifications.dailyHour")}
              options={HOURS.map((hour) => ({ value: String(hour), label: hourLabel(hour) }))}
              value={String(settings.digestHour)}
              onChange={(v) => v && v !== String(settings.digestHour) && void save({ digestHour: Number(v) }, { digestHour: Number(v) }, "dailyEmail")}
              findLabel={t("notifications.findHour")}
              clearable={false}
              className="w-36"
            />
          )}
          <Switch
            id="pref-daily-email"
            checked={settings.dailyEmail ?? true}
            onCheckedChange={(on) => void save({ dailyEmail: on }, { dailyEmail: on }, "dailyEmail")}
          />
        </PreferenceRow>
      </div>
    </PreferencesPart>
  );
};
