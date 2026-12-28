"use client";

import { useMessages, useTranslations } from "next-intl";
import type { Messages } from "@/i18n/messages";

type BrokenCode = keyof Messages["automations"]["broken"];

/** What a flow points at that is gone, from the backend's code: a clause without its full stop. */
export const useBrokenWords = () => {
  const t = useTranslations("automations.broken");
  const known = useMessages().automations.broken as Record<string, string>;
  return (code: string | null | undefined): string => t((code && code in known ? code : "UNKNOWN") as BrokenCode);
};
