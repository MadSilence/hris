"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@hugeicons/react";
import { Clock01Icon, Globe02Icon } from "@hugeicons/core-free-icons";

import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { Icon } from "@/components/desact/icon";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/desact/sheet";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { useClock } from "@/components/modules/firstRun/hooks";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { setDisplayPreferences, useTimeFormatter } from "@/lib/date";
import { offsetOf, timeZoneCity } from "@/lib/timeZones";
import { LanguageSelect, TimeZoneSelect } from "./PersonalPreferencesForm";

function Field({ id, icon, label, hint, children }: { id: string; icon: IconSvgElement; label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="fr-field-row">
      <label htmlFor={id}>{label}</label>
      <div className="fr-picked">
        <Icon icon={icon} />
        {children}
      </div>
      <p className="fr-hint">{hint}</p>
    </div>
  );
}

/**
 * The time zone and the language, over the welcome: a window on a computer, a sheet from below on a phone. Only what
 * the person changed is saved; the zone this device names stays a guess until they do.
 */
export function TimeLanguageWindow({
  wide,
  zone: shownZone,
  language: shownLanguage,
  companyTimeZone,
  onSavedAction,
  onClose,
}: {
  wide: boolean;
  zone: string;
  language: string | null;
  companyTimeZone: string | undefined;
  /** What moved: `zone` undefined when it did not, null for "same as the company". */
  onSavedAction: (saved: { zone?: string | null; languageChanged: boolean }) => void;
  onClose: () => void;
}) {
  const t = useTranslations("firstRun");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const time = useTimeFormatter();
  const now = useClock();
  const [zone, setZone] = React.useState<string | null>(shownZone);
  const [language, setLanguage] = React.useState(shownLanguage);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const effective = zone ?? companyTimeZone ?? "UTC";

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const zoneChanged = zone !== shownZone;
    const languageChanged = language !== null && language !== shownLanguage;
    if (!zoneChanged && !languageChanged) return onClose();
    setBusy(true);
    setError(null);
    const res = await answered(updateUserSettingsAction({
      ...(zoneChanged ? { timeZone: zone ?? undefined, clearTimeZone: zone === null } : {}),
      ...(languageChanged ? { language } : {}),
    }));
    setBusy(false);
    if (res.status !== ActionStatus.SUCCESS) {
      setError(res.errorMessage ?? null);
      return;
    }
    if (res.data) queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, res.data);
    if (zoneChanged) setDisplayPreferences({ timeZone: zone });
    onSavedAction({ zone: zoneChanged ? zone : undefined, languageChanged });
    onClose();
  };

  const fields = (
    <>
      <Field
        id="welcome-timezone"
        icon={Clock01Icon}
        label={t("preferences.timeZone.label")}
        hint={t("welcome.timeLanguage.nowThere", { time: time(now, { timeZone: effective }) })}
      >
        <TimeZoneSelect
          id="welcome-timezone"
          value={zone}
          onChange={setZone}
          companyTimeZone={companyTimeZone}
          closedLabel={t("welcome.timeLanguage.zone", { offset: offsetOf(effective).text, city: timeZoneCity(effective) })}
        />
      </Field>
      <Field id="welcome-language" icon={Globe02Icon} label={t("preferences.language.label")} hint={t("welcome.timeLanguage.languageHint")}>
        <LanguageSelect id="welcome-language" value={language} onChange={setLanguage} />
      </Field>
      <FormError message={error} />
    </>
  );
  const title = t("welcome.timeLanguage.title");
  const saveButton = (
    <Button type="submit" className="fr-button" loading={busy}>{tCommon("actions.save")}</Button>
  );

  if (!wide) {
    return (
      <Sheet open onOpenChange={(open) => !open && onClose()}>
        <SheetContent side="bottom" ownClose className="fr-sheet">
          <SheetTitle className="fr-window-title">{title}</SheetTitle>
          <SheetDescription className="sr-only">{t("welcome.timeLanguage.about")}</SheetDescription>
          <form onSubmit={save} className="fr-window-form">
            {fields}
            {saveButton}
          </form>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="fr-window">
        <DialogTitle className="fr-window-title">{title}</DialogTitle>
        <DialogDescription className="sr-only">{t("welcome.timeLanguage.about")}</DialogDescription>
        <form onSubmit={save} className="fr-window-form">
          {fields}
          <div className="fr-window-foot">
            <DialogCancel className="fr-button" onClick={onClose} disabled={busy} />
            {saveButton}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
