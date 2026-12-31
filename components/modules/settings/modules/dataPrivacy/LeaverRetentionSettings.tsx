"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ClockIcon, UserRemove01Icon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ActionStatus } from "@/components/models/ActionStatus";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/ui/SettingsSheet";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import type { RetentionSettings } from "@/models/leaverRetention";
import { setRetentionYearsAction } from "./actions/leaverRetentionActions";
import { useInvalidateLeaverRetention, useRetentionSettings } from "./hooks/useLeaverRetention";

export const DUE_FOR_ERASURE_HREF = "/settings/people/data-privacy/due";

/** Settings › Data and privacy: how long a leaver's files are kept, and who is past it. */
export const LeaverRetentionSettings: React.FC = () => {
  const t = useTranslations("settings");
  const settings = useRetentionSettings();
  if (settings.error && !settings.data) return <SettingsLoadError error={settings.error} onRetry={() => void settings.refetch()} />;
  return (
    <SettingsPage title={t("dataPrivacy.title")}>
      {settings.data ? <Retention settings={settings.data} /> : <SettingsSheetSkeleton sections={[2]} />}
    </SettingsPage>
  );
};

const Retention: React.FC<{ settings: RetentionSettings }> = ({ settings }) => {
  const t = useTranslations("settings");
  const invalidate = useInvalidateLeaverRetention();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const canErase = useCanAccess("PEOPLE.PROFILE", "MANAGE");
  const draft = usePlaceDraft({ years: String(settings.years) }, settings.version);
  const [wrong, setWrong] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const guard = useUnsavedChangesGuard(draft.dirty);

  const save = async (): Promise<boolean> => {
    const typed = draft.values.years.trim();
    const years = /^\d{1,3}$/.test(typed) ? Number(typed) : NaN;
    if (!(years >= 1 && years <= 100)) {
      setWrong(t("dataPrivacy.yearsInvalid"));
      return false;
    }
    if (!draft.dirty) return true;
    setError(null);
    setSaving(true);
    try {
      const result = await setRetentionYearsAction(years, draft.version ?? null);
      if (result.status !== ActionStatus.SUCCESS) {
        draft.refused(result);
        setWrong(result.fieldErrors?.years ?? null);
        if (!result.fieldErrors?.years && !isSavedElsewhere(result)) setError(result.errorMessage ?? t("dataPrivacy.saveFailed"));
        await invalidate();
        return false;
      }
      await invalidate();
      draft.clear();
      return true;
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {draft.savedElsewhere && <SavedElsewhere />}
      <SettingsSheet>
        <SettingsSection icon={UserRemove01Icon} title={t("dataPrivacy.leavers.title")}>
          {canEdit ? (
            <SettingsField
              label={t("dataPrivacy.leavers.keepFor")}
              htmlFor="leaver-retention-years"
              hint={t("dataPrivacy.leavers.hint")}
              error={wrong}
            >
              <div className="flex items-center gap-3">
                <Input
                  id="leaver-retention-years"
                  inputMode="numeric"
                  className="w-24 tabular-nums"
                  value={draft.values.years}
                  aria-invalid={wrong !== null || undefined}
                  disabled={saving}
                  onChange={(event) => {
                    draft.change({ years: event.target.value });
                    setWrong(null);
                    setError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void save();
                  }}
                />
                <span className="text-record text-primary">{t("dataPrivacy.leavers.yearsAfter")}</span>
              </div>
            </SettingsField>
          ) : (
            <SettingsValue
              label={t("dataPrivacy.leavers.keepFor")}
              value={t("dataPrivacy.leavers.yearsAfterFull", { n: settings.years })}
            />
          )}
          {/* Only to somebody who may erase a person: the list is theirs to act on. */}
          {canErase && (
            <div className="flex flex-col gap-2">
              <div className="flex min-h-12 items-center gap-2.5 rounded-popover bg-mist px-4 py-3">
                <Icon icon={ClockIcon} className="size-[18px] text-primary" />
                <span className="text-body text-primary">
                  {t.rich("dataPrivacy.leavers.due", { n: settings.dueCount, b: (chunks) => <b className="font-semibold">{chunks}</b> })}
                </span>
                <Link
                  href={DUE_FOR_ERASURE_HREF}
                  className="ml-1.5 rounded-control text-label text-accent-text no-underline outline-none hover:underline focus-visible:shadow-focus"
                >
                  {t("dataPrivacy.leavers.seeWho")}
                </Link>
              </div>
              <p className="text-hint text-tertiary">{t("dataPrivacy.leavers.dueHint")}</p>
            </div>
          )}
        </SettingsSection>
        {canEdit && (
          <SettingsSaveRow dirty={draft.dirty} saving={saving} error={error} invalid={wrong !== null} onSave={() => void save()} />
        )}
      </SettingsSheet>
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={draft.changes}
      />
    </>
  );
};
