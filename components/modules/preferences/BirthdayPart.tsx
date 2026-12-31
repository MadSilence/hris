"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { BirthdayCakeIcon } from "@hugeicons/core-free-icons";

import { Switch } from "@/components/desact/switch";
import { homeQueryKeys } from "@/components/modules/home/hooks";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { PreferenceRow, PreferencesPart, useSaveSetting } from "./sheet";

/**
 * Whether colleagues see the person's birthday, and whether the year goes with it. The year is asked only while the
 * birthday shows: there is nothing for it to add to otherwise.
 */
export const BirthdayPart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const queryClient = useQueryClient();
  const save = useSaveSetting();

  const change = async (payload: { showBirthdayOnHome?: boolean; showBirthYear?: boolean }) => {
    const saved = await save(payload, payload, "birthday");
    if (saved) void queryClient.invalidateQueries({ queryKey: homeQueryKeys.root });
  };

  return (
    <PreferencesPart icon={BirthdayCakeIcon} title={t("parts.birthday")}>
      <PreferenceRow htmlFor="pref-birthday" label={t("birthday.show")} hint={t("birthday.showHint")}>
        <Switch
          id="pref-birthday"
          checked={settings.showBirthdayOnHome}
          onCheckedChange={(on) => void change({ showBirthdayOnHome: on })}
        />
      </PreferenceRow>
      {settings.showBirthdayOnHome && (
        <PreferenceRow htmlFor="pref-birth-year" label={t("birthday.year")}>
          <Switch
            id="pref-birth-year"
            checked={settings.showBirthYear ?? false}
            onCheckedChange={(on) => void change({ showBirthYear: on })}
          />
        </PreferenceRow>
      )}
    </PreferencesPart>
  );
};
