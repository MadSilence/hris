"use client";

import * as React from "react";
import { isSavedElsewhere, saveRefusal } from "@/lib/errors/savedElsewhere";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Calendar03Icon, File01Icon } from "@hugeicons/core-free-icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { Switch } from "@/components/desact/switch";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { SavedElsewhere, SettingsSaveRow, SettingsSection, SettingsSheet, SettingsSheetSkeleton } from "@/components/ui/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import type { HubSettings, HubSettingsWrite } from "@/models/hub";
import { updateHubSettingsAction } from "../actions";
import { hubQueryKeys, useHubSettings } from "../hooks";
import { HubLoadError, LoadingBlock } from "../shared";
import { ManageFrame } from "./ManageFrame";
import { unwrapAction } from "@/lib/errors/unwrapAction";

const REMINDER_OPTIONS = ["1", "3", "7", "never"] as const;

/** The settings as they stand with the unsaved changes on top. */
export const applySettingsWrite = ({ celebrations, handbook, version }: HubSettings, write: HubSettingsWrite): HubSettings => ({
  version,
  handbook: handbook && {
    reminderDaysBefore: write.clearReminder ? null : write.reminderDaysBefore ?? handbook.reminderDaysBefore,
    notifyManagerOnMiss: write.notifyManagerOnMiss ?? handbook.notifyManagerOnMiss,
    onboardingTask: write.onboardingTask ?? handbook.onboardingTask,
  },
  celebrations: celebrations && {
    enabled: write.celebrationsEnabled ?? celebrations.enabled,
    birthdays: write.celebrateBirthdays ?? celebrations.birthdays,
    anniversaries: write.celebrateAnniversaries ?? celebrations.anniversaries,
    joiners: write.celebrateJoiners ?? celebrations.joiners,
  },
});

/** Only what differs: the server asks for a right per field, and a manager of one half may not send the other. */
export const changedSettings = (saved: HubSettings, shown: HubSettings): HubSettingsWrite => {
  const write: HubSettingsWrite = {};
  const [h, nextH] = [saved.handbook, shown.handbook];
  if (h && nextH) {
    if (nextH.reminderDaysBefore !== h.reminderDaysBefore) {
      if (nextH.reminderDaysBefore === null) write.clearReminder = true;
      else write.reminderDaysBefore = nextH.reminderDaysBefore;
    }
    if (nextH.notifyManagerOnMiss !== h.notifyManagerOnMiss) write.notifyManagerOnMiss = nextH.notifyManagerOnMiss;
    if (nextH.onboardingTask !== h.onboardingTask) write.onboardingTask = nextH.onboardingTask;
  }
  const [c, nextC] = [saved.celebrations, shown.celebrations];
  if (c && nextC) {
    if (nextC.enabled !== c.enabled) write.celebrationsEnabled = nextC.enabled;
    if (nextC.birthdays !== c.birthdays) write.celebrateBirthdays = nextC.birthdays;
    if (nextC.anniversaries !== c.anniversaries) write.celebrateAnniversaries = nextC.anniversaries;
    if (nextC.joiners !== c.joiners) write.celebrateJoiners = nextC.joiners;
  }
  return write;
};

const Row: React.FC<{ label: string; hint?: string; children: React.ReactNode; htmlFor?: string }> = ({ label, hint, children, htmlFor }) => (
  <div className="flex items-center justify-between gap-6">
    <label htmlFor={htmlFor} className="flex min-w-0 flex-col gap-0.5">
      <span className="text-body font-medium text-primary">{label}</span>
      {hint ? <span className="text-label font-normal text-secondary">{hint}</span> : null}
    </label>
    {children}
  </div>
);

/**
 * Hub settings: must-read reminders for whoever manages the handbook, celebrations for whoever manages the news. Changes wait
 * for Save; a refusal keeps them and says why beside the button.
 */
export const SettingsContainer: React.FC = () => {
  const t = useTranslations("hub");
  const tHub = useTranslations("settings.hub");
  const queryClient = useQueryClient();
  const settings = useHubSettings();
  const saved = settings.data;
  const [draft, setDraft] = React.useState<HubSettingsWrite>({});
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const s = saved && applySettingsWrite(saved, draft);
  const write = saved && s ? changedSettings(saved, s) : {};
  const changes = Object.keys(write).length;
  const dirty = changes > 0;
  // Taken with the first change, so a colleague's save in between is refused rather than overwritten unseen.
  const [held, setHeld] = React.useState<number | undefined>(undefined);
  const version = dirty ? held : saved?.version;
  const elsewhere = useSavedElsewhere(version, saved?.version, () => setHeld(saved?.version));
  const guard = useUnsavedChangesGuard(dirty);

  const change = (next: HubSettingsWrite) => {
    setError(null);
    if (!dirty) setHeld(saved?.version);
    setDraft((current) => ({ ...current, ...next }));
  };

  const save = async (): Promise<boolean> => {
    if (!dirty) return true;
    if (saving) return false;
    setSaving(true);
    setError(null);
    try {
      const next = unwrapAction(await updateHubSettingsAction({ ...write, version }));
      queryClient.setQueryData(hubQueryKeys.settings, next);
      void queryClient.invalidateQueries({ queryKey: hubQueryKeys.homeRoot });
      setDraft({});
      elsewhere.clear();
      return true;
    } catch (refusal) {
      setError(saveRefusal(refusal));
      if (isSavedElsewhere(refusal)) await settings.refetch();
      elsewhere.refused(refusal);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <ManageFrame>
      <div className="flex flex-1 flex-col">
        {settings.isLoading ? (
          <LoadingBlock className="*:mx-0" skeleton={<SettingsSheetSkeleton sections={[3, 3]} />} />
        ) : settings.isError || !s ? (
          <HubLoadError error={settings.error} title={t("settings.error")} line={tHub("errorText")} onRetry={() => void settings.refetch()} />
        ) : (
          <>
            {dirty && elsewhere.shown && <SavedElsewhere className="mx-0" />}
            <SettingsSheet className="mx-0">
            {s.handbook && <SettingsSection icon={File01Icon} title={t("settings.mustRead")}>
              <div className="flex flex-col gap-5">
              <Row label={t("settings.remind")} hint={t("settings.remindHint")}>
                <Select
                  value={s.handbook.reminderDaysBefore === null ? "never" : String(s.handbook.reminderDaysBefore)}
                  onValueChange={(v) => change(v === "never" ? { clearReminder: true } : { clearReminder: false, reminderDaysBefore: Number(v) })}
                >
                  <SelectTrigger className="w-45 bg-card [&_svg]:text-primary" aria-label={t("settings.remind")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REMINDER_OPTIONS.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o === "never" ? t("settings.dontRemind") : o === "7" ? t("settings.weekBefore") : t("settings.daysBefore", { count: Number(o) })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Row>
              <Row label={t("settings.tellManager")} hint={t("settings.tellManagerHint")} htmlFor="hub-tell-manager">
                <Switch
                  id="hub-tell-manager"
                  aria-label={t("settings.tellManagerName")}
                  checked={s.handbook.notifyManagerOnMiss}
                  onCheckedChange={(v) => change({ notifyManagerOnMiss: v })}
                />
              </Row>
              <Row label={t("settings.onboarding")} hint={t("settings.onboardingHint")} htmlFor="hub-onboarding">
                <Switch id="hub-onboarding" aria-label={t("settings.onboardingName")} checked={s.handbook.onboardingTask} onCheckedChange={(v) => change({ onboardingTask: v })} />
              </Row>
              </div>
            </SettingsSection>}

            {s.celebrations && <SettingsSection
              icon={Calendar03Icon}
              title={t("settings.celebrations")}
              beside={
                <Switch
                  aria-label={t("settings.showCelebrations")}
                  checked={s.celebrations.enabled}
                  onCheckedChange={(v) => change({ celebrationsEnabled: v })}
                />
              }
            >
              <div className="flex flex-col gap-5">
              {/* Off, the kinds are not offered at all. */}
              {s.celebrations.enabled
                ? (
                    [
                      ["celebrateBirthdays", "birthdays", t("settings.birthdays"), t("settings.celebrationsHint")],
                      ["celebrateAnniversaries", "anniversaries", t("settings.anniversaries"), undefined],
                      ["celebrateJoiners", "joiners", t("settings.joiners"), undefined],
                    ] as const
                  ).map(([field, read, label, hint]) => (
                    <Row key={field} label={label} hint={hint} htmlFor={`hub-${read}`}>
                      <Switch id={`hub-${read}`} checked={s.celebrations![read]} onCheckedChange={(v) => change({ [field]: v })} />
                    </Row>
                  ))
                : <p className="text-hint text-tertiary">{t("settings.celebrationsOff")}</p>}
              </div>
            </SettingsSection>}
            <SettingsSaveRow dirty={dirty} saving={saving} error={error} onSave={() => void save()} />
            </SettingsSheet>
          </>
        )}
      </div>
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={changes}
      />
    </ManageFrame>
  );
};
