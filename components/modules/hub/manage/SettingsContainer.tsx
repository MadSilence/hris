"use client";

import * as React from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { Switch } from "@/components/desact/switch";
import type { HubSettings, HubSettingsWrite } from "@/models/hub";
import { updateHubSettingsAction } from "../actions";
import { hubQueryKeys, unwrapHub, useHubSettings } from "../hooks";
import { HubHeading, HubLoadError, LoadingBlock, PersonAvatar, SkeletonRows } from "../shared";
import { HubPeopleField } from "./audience";
import { ManageFrame } from "./ManageFrame";

const REMINDER_OPTIONS = ["1", "3", "7", "never"] as const;

/** What a partial write does to the settings on screen, so the change shows before the answer arrives. */
export const applySettingsWrite = (settings: HubSettings, write: HubSettingsWrite): HubSettings => ({
  ...settings,
  reminderDaysBefore: write.clearReminder ? null : write.reminderDaysBefore ?? settings.reminderDaysBefore,
  notifyManagerOnMiss: write.notifyManagerOnMiss ?? settings.notifyManagerOnMiss,
  onboardingTask: write.onboardingTask ?? settings.onboardingTask,
  celebrations: {
    enabled: write.celebrationsEnabled ?? settings.celebrations.enabled,
    birthdays: write.celebrateBirthdays ?? settings.celebrations.birthdays,
    anniversaries: write.celebrateAnniversaries ?? settings.celebrations.anniversaries,
    joiners: write.celebrateJoiners ?? settings.celebrations.joiners,
  },
});

const Row: React.FC<{ label: string; hint?: string; children: React.ReactNode; htmlFor?: string }> = ({ label, hint, children, htmlFor }) => (
  <div className="flex items-center justify-between gap-6 border-t border-divider px-5 py-4 first:border-t-0">
    <label htmlFor={htmlFor} className="flex min-w-0 flex-col">
      <span className="text-body font-medium text-primary">{label}</span>
      {hint ? <span className="text-label font-normal text-tertiary">{hint}</span> : null}
    </label>
    {children}
  </div>
);

/** One block of the page: its name in the left column, its controls in a card on the right. */
const Block: React.FC<{ heading: React.ReactNode; children?: React.ReactNode }> = ({ heading, children }) => (
  <section className="grid grid-cols-[240px_minmax(0,832px)] gap-12">
    <div className="pt-4">{heading}</div>
    {children ? <div className="flex flex-col rounded-card border border-divider bg-card shadow-card">{children}</div> : <div />}
  </section>
);

/**
 * Hub settings: who can post and edit pages, must-read reminders, celebrations. Every change saves at once; a failure
 * says so with Retry and the control returns to what it was.
 */
export const SettingsContainer: React.FC = () => {
  const t = useTranslations("hub");
  const queryClient = useQueryClient();
  const settings = useHubSettings();
  const s = settings.data;

  const save = async (write: HubSettingsWrite) => {
    const before = queryClient.getQueryData<HubSettings>(hubQueryKeys.settings);
    if (before && !write.editorRoleIds && !write.editorUserIds) {
      queryClient.setQueryData(hubQueryKeys.settings, applySettingsWrite(before, write));
    }
    try {
      const next = unwrapHub(await updateHubSettingsAction(write));
      queryClient.setQueryData(hubQueryKeys.settings, next);
      void queryClient.invalidateQueries({ queryKey: ["HUB", "HOME"] });
    } catch {
      if (before) queryClient.setQueryData(hubQueryKeys.settings, before);
      toast.error(t("settings.saveFailed"), { action: { label: t("page.retry"), onClick: () => void save(write) } });
    }
  };

  const fixedRoles = (s?.editors.roles ?? []).filter((r) => !r.editableHere);
  const editableRoleIds = (s?.editors.roles ?? []).filter((r) => r.editableHere).map((r) => r.id);
  const peopleIds = (s?.editors.people ?? []).map((p) => p.id);

  return (
    <ManageFrame tabsAside={s ? <span className="text-hint text-disabled">{t("settings.autosave")}</span> : null}>
      <div className="flex flex-col gap-8">
        {settings.isLoading ? (
          <LoadingBlock skeleton={<SkeletonRows count={6} height="h-12" />} />
        ) : settings.isError || !s ? (
          <HubLoadError error={settings.error} title={t("settings.error")} onRetry={() => void settings.refetch()} />
        ) : (
          <>
            {/* Only the people and roles here post and edit, always for the whole company. */}
            <Block heading={<HubHeading>{t("settings.editors")}</HubHeading>}>
              <div className="px-5 py-4">
                {/* The roles that always stay are chips without ×, then the people and roles added here. */}
                <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-control border border-field bg-card px-1.5 py-1 transition-[border-color,box-shadow] hover:bg-subtle focus-within:border-accent focus-within:shadow-focus">
                  {fixedRoles.map((role) => (
                    <span key={role.id} className="inline-flex h-6.5 items-center gap-1.5 rounded-pill bg-mist pr-2.5 pl-0.75 text-label text-primary">
                      <PersonAvatar person={{ name: role.name, avatarUrl: null }} size={20} />
                      {role.name}
                    </span>
                  ))}
                  <div className="min-w-48 flex-1 [&>div]:min-h-7 [&>div]:border-0 [&>div]:bg-transparent [&>div]:p-0 [&>div]:shadow-none">
                    <HubPeopleField
                      ariaLabel={t("settings.addEditor")}
                      placeholder={t("settings.addEditor")}
                      value={{ roleIds: editableRoleIds, userIds: peopleIds }}
                      onChange={(next) => void save({ editorRoleIds: [...next.roleIds, ...fixedRoles.map((r) => r.id)], editorUserIds: next.userIds })}
                    />
                  </div>
                </div>
              </div>
            </Block>

            <Block heading={<HubHeading>{t("settings.mustRead")}</HubHeading>}>
              <Row label={t("settings.remind")} hint={t("settings.remindHint")}>
                <Select
                  value={s.reminderDaysBefore === null ? "never" : String(s.reminderDaysBefore)}
                  onValueChange={(v) => void save(v === "never" ? { clearReminder: true } : { reminderDaysBefore: Number(v) })}
                >
                  <SelectTrigger className="w-40 bg-card [&_svg]:text-primary" aria-label={t("settings.remind")}>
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
                  checked={s.notifyManagerOnMiss}
                  onCheckedChange={(v) => void save({ notifyManagerOnMiss: v })}
                />
              </Row>
              <Row label={t("settings.onboarding")} hint={t("settings.onboardingHint")} htmlFor="hub-onboarding">
                <Switch id="hub-onboarding" aria-label={t("settings.onboardingName")} checked={s.onboardingTask} onCheckedChange={(v) => void save({ onboardingTask: v })} />
              </Row>
            </Block>

            <Block
              heading={
                <span className="flex items-center gap-3">
                  <HubHeading>{t("settings.celebrations")}</HubHeading>
                  <Switch
                    aria-label={t("settings.showCelebrations")}
                    checked={s.celebrations.enabled}
                    onCheckedChange={(v) => void save({ celebrationsEnabled: v })}
                  />
                </span>
              }
            >
              {/* Off, the kinds are not offered at all. */}
              {s.celebrations.enabled
                ? (
                    [
                      ["celebrateBirthdays", "birthdays", t("settings.birthdays"), t("settings.celebrationsHint")],
                      ["celebrateAnniversaries", "anniversaries", t("settings.anniversaries"), undefined],
                      ["celebrateJoiners", "joiners", t("settings.joiners"), undefined],
                    ] as const
                  ).map(([write, read, label, hint]) => (
                    <Row key={write} label={label} hint={hint} htmlFor={`hub-${read}`}>
                      <Switch id={`hub-${read}`} checked={s.celebrations[read]} onCheckedChange={(v) => void save({ [write]: v })} />
                    </Row>
                  ))
                : null}
            </Block>
          </>
        )}
      </div>
    </ManageFrame>
  );
};
