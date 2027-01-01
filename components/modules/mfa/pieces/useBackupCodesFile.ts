"use client";

import { useTranslations } from "next-intl";
import { saveBlob } from "@/lib/saveBlob";

/** Saves the backup codes as a file that says what they are: found months later, bare codes say nothing. */
export const useBackupCodesFile = () => {
  const t = useTranslations("auth");
  return (codes: string[]) =>
    saveBlob(new Blob([`${t("mfa.backupCodes.fileHeading")}\n\n${codes.join("\n")}\n`], { type: "text/plain" }), "backup-codes.txt");
};
