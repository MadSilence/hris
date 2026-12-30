"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FileImportIcon, SignatureIcon } from "@hugeicons/core-free-icons";

import type { DocumentDTO } from "@/api/modules/documents/dto";
import { Icon } from "@/components/desact/icon";
import { RowAction } from "@/components/ui/RowActionsMenu";
import { useShortDates } from "@/lib/date";

export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** What a file is called in a sentence — "your passport": its category, or its name without the extension. */
const whatOf = (d: DocumentDTO) => (d.categoryName ?? d.name.replace(/\.[^.]+$/, "")).toLowerCase();

/** Its date is near or past, so a new one is worth asking for. */
export const isFlagged = (d: Pick<DocumentDTO, "expiryState">) => d.expiryState === "EXPIRING" || d.expiryState === "EXPIRED";

/** Only a PDF is signed, once, and by one signing at a time. */
export const isSendable = (d: Pick<DocumentDTO, "mimeType" | "signedAt">, outForSignature: boolean) =>
  d.mimeType === "application/pdf" && !d.signedAt && !outForSignature;

/** The note suggested for one file's new copy. */
export const useFileNote = () => {
  const t = useTranslations("signing");
  const shortDates = useShortDates();
  return (d: DocumentDTO) => {
    if (!d.expiresOn || !isFlagged(d)) return t("requests.noteDefault");
    const words = { what: whatOf(d), date: shortDates.date(d.expiresOn) };
    return d.expiryState === "EXPIRED" ? t("requests.noteExpired", words) : t("requests.noteExpires", words);
  };
};

export const SendForSignatureItem: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const t = useTranslations("signing");
  return <RowAction icon={<Icon icon={SignatureIcon} size="sm" />} onClick={onClick}>{t("menu.send")}</RowAction>;
};

export const RequestNewItem: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const t = useTranslations("signing");
  return <RowAction icon={<Icon icon={FileImportIcon} size="sm" />} onClick={onClick}>{t("requests.newOne")}</RowAction>;
};
