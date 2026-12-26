"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { exportPersonalData } from "@/components/modules/organization/modules/profile/actions/exportPersonalData";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { PreferenceRow, PreferencesPart } from "./sheet";

/** The person's own data as one file, whatever their role. */
export const YourDataPart: React.FC<{ userId: string }> = ({ userId }) => {
  const t = useTranslations("preferences");
  const [busy, setBusy] = React.useState(false);

  const download = async () => {
    setBusy(true);
    try {
      await exportPersonalData(userId);
      showSuccess(t("yourData.done"));
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PreferencesPart icon={Download01Icon} title={t("parts.yourData")}>
      <PreferenceRow label={t("yourData.lead")} hint={t("yourData.hint")}>
        <Button
          type="button"
          variant="secondary"
          loading={busy}
          loadingLabel={t("yourData.preparing")}
          onClick={() => void download()}
        >
          {t("yourData.download")}
        </Button>
      </PreferenceRow>
    </PreferencesPart>
  );
};
