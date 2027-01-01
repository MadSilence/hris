"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { usePlaceholderLabel } from "@/components/modules/automations/settings/tokens";
import type { Process } from "@/models/lifecycle";
import { listInSentence } from "@/lib/listInSentence";

/** The welcome message is held back while a field it uses is empty; this says which, and where to fill them in. */
export const MessageWaits: React.FC<{ process: Process }> = ({ process }) => {
  const t = useTranslations("lifecycle");
  const locale = useLocale();
  const label = usePlaceholderLabel();
  const fields = process.messageWaitsFor ?? [];
  if (fields.length === 0) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label font-normal text-status-pending-text">
      <Icon icon={AlertCircleIcon} size="sm" className="size-3.5 shrink-0" />
      <span>
        {t("process.messageWaits", {
          fields: listInSentence(fields.map(label), "conjunction", locale),
          count: fields.length,
        })}
      </span>
      <Link href={`/organization/people/${process.target.id}/personal`} className="ml-1 font-medium text-accent-text no-underline hover:underline">
        {t("process.fillIn")}
      </Link>
    </p>
  );
};
