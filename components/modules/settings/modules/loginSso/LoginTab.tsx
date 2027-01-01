"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { ClockIcon, LockPasswordIcon, Login03Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import type { MfaRequirement, SecuritySettingsDTO } from "@/api/modules/mfa/dto";
import { Icon } from "@/components/desact/icon";
import { Switch } from "@/components/desact/switch";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveIdentityConnectionAction } from "@/components/modules/identity/actions";
import { ModeWarning } from "@/components/modules/identity/components/sso/ModeWarning";
import { ProviderLogo, useProviderNames } from "@/components/modules/identity/components/sso/provider";
import { useInvalidateIdentity } from "@/components/modules/identity/hooks";
import { updateSecuritySettingsAction } from "@/components/modules/mfa/actions";
import { SECURITY_COVERAGE_QK, SECURITY_SETTINGS_QK } from "@/components/modules/mfa/hooks";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SavedElsewhere, SettingsField, SettingsSaveRow, SettingsSection, SettingsSheet } from "@/components/ui/SettingsSheet";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { explain } from "@/lib/feedback/explainToast";
import { CoverageDialog } from "./CoverageDialog";

const LEVEL: Record<MfaRequirement, number> = { NOBODY: 0, PRIVILEGED: 1, EVERYONE: 2 };
const REMEMBER = [0, 7, 14, 30];
const IDLE = [
  { minutes: 24 * 60, key: "mfa.security.idle.day" },
  { minutes: 3 * 24 * 60, key: "mfa.security.idle.threeDays" },
  { minutes: 7 * 24 * 60, key: "mfa.security.idle.week" },
  { minutes: 14 * 24 * 60, key: "mfa.security.idle.twoWeeks" },
  { minutes: 30 * 24 * 60, key: "mfa.security.idle.month" },
] as const;

type Mode = IdentityConnectionDTO["ssoMode"];

/** The ways to log in, who needs a second step and how long a login lasts, kept by one Save. */
export const LoginTab: React.FC<{ settings: SecuritySettingsDTO; connection: IdentityConnectionDTO }> = ({ settings, connection }) => {
  const t = useTranslations("auth");
  const tSettings = useTranslations("settings");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const invalidateIdentity = useInvalidateIdentity();
  const security = usePlaceDraft(
    { mfaRequired: settings.mfaRequired, mfaRememberDays: settings.mfaRememberDays, sessionIdleMinutes: settings.sessionIdleMinutes },
    settings.version,
  );
  const ways = usePlaceDraft({ ssoMode: connection.ssoMode }, connection.version);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [seeWho, setSeeWho] = React.useState(false);

  const { mfaRequired, mfaRememberDays, sessionIdleMinutes } = security.values;
  const dirty = security.dirty || ways.dirty;
  const guard = useUnsavedChangesGuard(dirty);

  const save = async (): Promise<boolean> => {
    if (!dirty) return true;
    setSaving(true);
    setError(null);
    try {
      if (security.dirty) {
        const res = await updateSecuritySettingsAction({ ...security.values, version: security.version });
        if (res.status !== ActionStatus.SUCCESS) {
          security.refused(res);
          setError(isSavedElsewhere(res) ? null : (res.errorMessage ?? null));
          void queryClient.invalidateQueries({ queryKey: SECURITY_SETTINGS_QK });
          return false;
        }
        queryClient.setQueryData(SECURITY_SETTINGS_QK, res.data);
        void queryClient.invalidateQueries({ queryKey: SECURITY_COVERAGE_QK });
        security.clear();
      }
      // Last, because turning the password off can end the reader's own login.
      if (ways.dirty) {
        const res = await saveIdentityConnectionAction({ ssoMode: ways.values.ssoMode, version: ways.version ?? null });
        if (res.status !== ActionStatus.SUCCESS) {
          ways.refused(res);
          setError(isSavedElsewhere(res) ? null : (res.errorMessage ?? null));
          void invalidateIdentity();
          return false;
        }
        await invalidateIdentity();
        ways.clear();
      }
      return true;
    } finally {
      setSaving(false);
    }
  };

  const covered =
    mfaRequired === "EVERYONE"
      ? { count: settings.everyoneCount, without: settings.everyoneWithoutFactor }
      : { count: settings.privilegedCount, without: settings.privilegedWithoutFactor };

  const remember = REMEMBER.includes(mfaRememberDays) ? REMEMBER : [...REMEMBER, mfaRememberDays];
  const idle = IDLE.map((one) => ({ value: String(one.minutes), label: t(one.key) }));
  if (!IDLE.some((one) => one.minutes === sessionIdleMinutes)) {
    const label =
      sessionIdleMinutes % 60 === 0
        ? tCommon("time.hours", { count: sessionIdleMinutes / 60 })
        : tCommon("time.minutes", { count: sessionIdleMinutes });
    idle.unshift({ value: String(sessionIdleMinutes), label });
  }

  return (
    <>
      {(security.savedElsewhere || ways.savedElsewhere) && <SavedElsewhere />}
      <SettingsSheet>
        <SettingsSection icon={Login03Icon} title={tSettings("loginSso.ways.title")}>
          <Ways
            connection={connection}
            mode={ways.values.ssoMode}
            onMode={(ssoMode) => ways.change({ ssoMode })}
            disabled={saving}
          />
        </SettingsSection>

        <SettingsSection icon={SquareLock02Icon} title={t("mfa.security.title")}>
          <SettingsField
            label={t("mfa.security.requiredFor")}
            htmlFor="security-mfa-required"
            hint={
              mfaRequired === "NOBODY" ? (
                t("mfa.security.ownChoice")
              ) : (
                <>
                  {t("mfa.security.covered", covered)}
                  {/* The list is of the saved setting. */}
                  {mfaRequired === settings.mfaRequired && (
                    <button
                      type="button"
                      onClick={() => setSeeWho(true)}
                      className="ml-2.5 cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
                    >
                      {t("mfa.security.seeWho")}
                    </button>
                  )}
                </>
              )
            }
          >
            <SearchableSelect
              id="security-mfa-required"
              options={[
                { value: "NOBODY", label: t("mfa.security.requirement.nobody"), description: t("mfa.security.requirement.nobodyHint") },
                { value: "PRIVILEGED", label: t("mfa.security.requirement.privileged"), description: t("mfa.security.requirement.privilegedHint") },
                { value: "EVERYONE", label: t("mfa.security.requirement.everyone"), description: t("mfa.security.requirement.everyoneHint") },
              ]}
              value={mfaRequired}
              onChange={(value) => value && security.change({ mfaRequired: value as MfaRequirement })}
              findLabel={t("mfa.security.findGroup")}
              clearable={false}
              disabled={saving}
            />
          </SettingsField>
          {LEVEL[mfaRequired] > LEVEL[settings.mfaRequired] && covered.without > 0 && (
            <p role="status" className="text-label font-normal text-primary">{t("mfa.security.raiseHint")}</p>
          )}
          {mfaRequired !== "NOBODY" && (
            <SettingsField label={t("mfa.security.rememberFor")} htmlFor="security-remember" hint={t("mfa.security.ownersAlwaysAsked")}>
              <SearchableSelect
                id="security-remember"
                options={remember.map((days) => ({
                  value: String(days),
                  label: days === 0 ? t("mfa.security.rememberNever") : t("mfa.security.rememberDays", { count: days }),
                }))}
                value={String(mfaRememberDays)}
                onChange={(value) => value && security.change({ mfaRememberDays: Number(value) })}
                findLabel={t("mfa.security.findDuration")}
                clearable={false}
                disabled={saving}
              />
            </SettingsField>
          )}
        </SettingsSection>

        <SettingsSection icon={ClockIcon} title={t("mfa.security.stayingTitle")}>
          <SettingsField label={t("mfa.security.idleFor")} htmlFor="security-idle" hint={t("mfa.security.absoluteLimit")}>
            <SearchableSelect
              id="security-idle"
              options={idle}
              value={String(sessionIdleMinutes)}
              onChange={(value) => value && security.change({ sessionIdleMinutes: Number(value) })}
              findLabel={t("mfa.security.findDuration")}
              clearable={false}
              disabled={saving}
            />
          </SettingsField>
        </SettingsSection>

        <SettingsSaveRow dirty={dirty} saving={saving} error={error} onSave={() => void save()} />
      </SettingsSheet>
      <CoverageDialog open={seeWho} onClose={() => setSeeWho(false)} />
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={security.changes + ways.changes}
      />
    </>
  );
};

/** One switch per way; together they are the one setting of single sign-on. The last way on cannot be turned off. */
const Ways: React.FC<{
  connection: IdentityConnectionDTO;
  mode: Mode;
  onMode: (mode: Mode) => void;
  disabled: boolean;
}> = ({ connection, mode, onMode, disabled }) => {
  const t = useTranslations("settings");
  const names = useProviderNames()(connection.provider, connection.buttonName);
  const password = mode !== "REQUIRED";
  const provider = mode !== "OFF";
  const set = (nextPassword: boolean, nextProvider: boolean) => {
    if (!nextPassword && !nextProvider) explain(t("loginSso.ways.lastWay"));
    else onMode(!nextProvider ? "OFF" : nextPassword ? "OPTIONAL" : "REQUIRED");
  };
  return (
    <div className="flex flex-col">
      <Way
        mark={<Icon icon={LockPasswordIcon} className="size-[18px] text-secondary" />}
        name={t("loginSso.ways.password")}
        on={password}
        onChange={(on) => set(on, provider)}
        disabled={disabled}
      />
      {connection.configured && (
        <Way
          mark={<ProviderLogo provider={connection.provider} size={18} />}
          name={names.full}
          on={provider}
          onChange={(on) => set(password, on)}
          disabled={disabled}
        />
      )}
      <ModeWarning from={connection.ssoMode} to={mode} />
    </div>
  );
};

const Way: React.FC<{
  mark: React.ReactNode;
  name: string;
  on: boolean;
  onChange: (on: boolean) => void;
  disabled: boolean;
}> = ({ mark, name, on, onChange, disabled }) => {
  const id = React.useId();
  return (
    <div className="flex h-[52px] items-center gap-3 border-t border-divider first:h-10 first:border-t-0 [&:first-child:not(:last-child)]:mb-1.5">
      {mark}
      <label htmlFor={id} className="min-w-0 flex-1 truncate text-body font-medium text-primary">{name}</label>
      <Switch id={id} checked={on} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
};
