"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SettingsSection } from "@/components/ui/SettingsSheet";
import { FormButtons } from "./FormButtons";
import { ModeWarning } from "./ModeWarning";
import { useProviderNames } from "./provider";
import { useSaveConnection } from "./useSaveConnection";

type Mode = IdentityConnectionDTO["ssoMode"];

/** The same setting as the switches of the Login tab, said as one choice. */
export const WhoLogsIn: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const provider = useProviderNames()(c.provider, c.buttonName).short;
  const { save, saving, error, setError } = useSaveConnection();
  const [picked, setPicked] = React.useState<{ mode: Mode; version: number | null } | null>(null);
  const mode = picked?.mode ?? c.ssoMode;
  const title = t("identity.provider.who", { provider });

  const pick = (next: Mode) =>
    setPicked((before) => (next === c.ssoMode ? null : { mode: next, version: before?.version ?? c.version }));

  return (
    <SettingsSection icon={UserGroupIcon} title={title}>
      <div className="flex flex-col gap-2">
        <SearchableSelect
          aria-label={title}
          options={[
            { value: "OFF", label: t("identity.mode.off") },
            { value: "OPTIONAL", label: t("identity.mode.optional") },
            { value: "REQUIRED", label: t("identity.mode.required") },
          ]}
          value={mode}
          onChange={(value) => value && pick(value as Mode)}
          findLabel={t("identity.sso.findMode")}
          clearable={false}
          disabled={saving}
        />
        <p className="text-hint text-tertiary">{t("identity.mode.hint")}</p>
        <ModeWarning from={c.ssoMode} to={mode} />
      </div>
      {picked && (
        <FormButtons
          onCancel={() => {
            setPicked(null);
            setError(null);
          }}
          onSave={() => void save({ ssoMode: picked.mode, version: picked.version }).then((saved) => saved && setPicked(null))}
          saving={saving}
          error={error}
        />
      )}
    </SettingsSection>
  );
};
