"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { copyText } from "@/lib/clipboard";
import { SettingsField } from "@/components/ui/SettingsSheet";

/** A value of ours to paste somewhere else. */
export const CopyValue: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const t = useTranslations("common");
  const [copied, setCopied] = React.useState<boolean | null>(null);
  const labelId = React.useId();
  return (
    <SettingsField label={label} labelId={labelId} error={copied === false ? t("states.copyFailed") : null}>
      <div className="flex h-10 min-w-0 items-center justify-between gap-2.5 rounded-popover bg-mist px-3">
        <code className="min-w-0 truncate text-label text-primary">{value}</code>
        <button
          type="button"
          aria-describedby={labelId}
          onClick={() => void copyText(value).then(setCopied)}
          className="shrink-0 cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
        >
          {copied ? t("states.copied") : t("actions.copy")}
        </button>
      </div>
    </SettingsField>
  );
};
