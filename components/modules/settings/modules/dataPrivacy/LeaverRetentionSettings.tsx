"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useCanAccess } from "@/components/auth/useAccess";
import { showSuccess } from "@/lib/errors/errorToast";
import { ActionStatus } from "@/components/models/ActionStatus";
import { setRetentionYearsAction } from "./actions/leaverRetentionActions";
import { useInvalidateLeaverRetention, useRetentionSettings } from "./hooks/useLeaverRetention";

export const DUE_FOR_ERASURE_HREF = "/settings/people/data-privacy/due";

/** How long a leaver's files are kept, and who is past it. The count only lists: nothing is erased on its own. */
export const LeaverRetentionSettings: React.FC = () => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const settings = useRetentionSettings();
  const invalidate = useInvalidateLeaverRetention();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const canErase = useCanAccess("PEOPLE.PROFILE", "MANAGE");
  const [draft, setDraft] = useState<string | null>(null);
  // As it was when the typing started: a refetch behind the field must not make the change somebody else's.
  const openedVersion = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (settings.error) return <ErrorState error={settings.error} compact onRetry={() => void settings.refetch()} />;

  const stored = settings.data?.years ?? 6;
  const value = draft ?? String(stored);

  const save = async () => {
    if (draft === null) return;
    const years = /^\d{1,3}$/.test(value.trim()) ? Number(value.trim()) : NaN;
    if (!(years >= 1 && years <= 100)) {
      setError(t("dataPrivacy.yearsInvalid"));
      return;
    }
    if (years === stored) {
      setDraft(null);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const result = await setRetentionYearsAction(years, openedVersion.current);
      if (result.status !== ActionStatus.SUCCESS) {
        setError(result.fieldErrors?.years ?? result.errorMessage ?? t("dataPrivacy.saveFailed"));
        return;
      }
      setDraft(null);
      await invalidate();
      showSuccess(t("dataPrivacy.saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6 rounded-card border border-divider bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-section-title text-primary">{t("dataPrivacy.leavers.title")}</h2>
        <p className="text-body text-secondary">{t("dataPrivacy.leavers.description")}</p>
      </div>

      {settings.isLoading ? (
        <Skeleton className="h-10 w-80" />
      ) : (
        <form
          noValidate
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Label htmlFor="leaver-retention-years" className="text-body text-primary">
              {t("dataPrivacy.leavers.keepFor")}
            </Label>
            <Input
              id="leaver-retention-years"
              inputMode="numeric"
              className="w-24 tabular-nums"
              value={value}
              aria-invalid={error !== null}
              disabled={!canEdit || saving}
              onChange={(event) => {
                if (draft === null) openedVersion.current = settings.data?.version ?? null;
                setDraft(event.target.value);
                setError(null);
              }}
            />
            <span className="text-body text-primary">{t("dataPrivacy.leavers.yearsAfter")}</span>
            {canEdit && draft !== null && (
              <Button type="submit" loading={saving}>
                {tCommon("actions.save")}
              </Button>
            )}
          </div>
          <p className="text-hint text-tertiary">{t("dataPrivacy.leavers.hint")}</p>
          <FormError message={error} />
        </form>
      )}

      {/* Only to somebody who may erase a person: the list is theirs to act on. */}
      {canErase && (
        <div className="flex items-center justify-between gap-4 border-t border-divider pt-5">
          <div className="space-y-1">
            <div className="text-body font-medium text-primary">{t("dataPrivacy.leavers.dueNow")}</div>
            {settings.isLoading ? (
              <Skeleton className="h-4 w-56" />
            ) : (
              <div className="text-hint text-tertiary">
                {t("dataPrivacy.leavers.dueCount", { n: settings.data?.dueCount ?? 0 })}
              </div>
            )}
          </div>
          <Button asChild variant="secondary">
            <Link href={DUE_FOR_ERASURE_HREF}>{t("dataPrivacy.leavers.seeWho")}</Link>
          </Button>
        </div>
      )}
    </section>
  );
};
