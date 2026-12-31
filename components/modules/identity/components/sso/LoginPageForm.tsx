"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { Input } from "@/components/desact/input";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { CopyValue } from "./CopyValue";
import { FormButtons } from "./FormButtons";
import { useSaveConnection } from "./useSaveConnection";

/** The hours offered; one set elsewhere stays in the list. */
const HOURS = [1, 4, 8, 12, 24];

/** The button on the login page and how long a login through the provider lasts. */
export const LoginPageForm: React.FC<{ c: IdentityConnectionDTO; onClose: () => void }> = ({ c, onClose }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const { save, saving, error } = useSaveConnection();
  const [version] = React.useState(c.version);
  const [buttonName, setButtonName] = React.useState(c.buttonName ?? "");
  const [hours, setHours] = React.useState(c.ssoSessionHours);
  const named = c.provider === "OTHER";
  const offered = HOURS.includes(hours) ? HOURS : [...HOURS, hours].sort((a, b) => a - b);

  return (
    <>
      {named && (
        <SettingsField label={t("identity.sso.buttonName")} htmlFor="idp-button-name" hint={t("identity.sso.buttonNameHint")}>
          <Input id="idp-button-name" maxLength={40} value={buttonName} onChange={(e) => setButtonName(e.currentTarget.value)} />
        </SettingsField>
      )}
      <SettingsField label={t("identity.sso.sessionLasts")} htmlFor="idp-hours">
        <SearchableSelect
          id="idp-hours"
          options={offered.map((h) => ({ value: String(h), label: tCommon("time.hours", { count: h }) }))}
          value={String(hours)}
          onChange={(value) => value && setHours(Number(value))}
          findLabel={t("identity.sso.findDuration")}
          clearable={false}
        />
      </SettingsField>
      <CopyValue label={t("identity.sso.tileUrl")} value={c.tileUrl} />
      <FormButtons
        onCancel={onClose}
        onSave={() =>
          void save({ ...(named ? { buttonName } : {}), ssoSessionHours: hours, version }).then((saved) => saved && onClose())
        }
        saving={saving}
        error={error}
      />
    </>
  );
};
