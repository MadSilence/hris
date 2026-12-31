"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SettingsField } from "@/components/ui/SettingsSheet";

/** A value of ours to paste somewhere else. */
export const CopyValue: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const t = useTranslations("common");
  const [copied, setCopied] = React.useState(false);
  const labelId = React.useId();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <SettingsField label={label} labelId={labelId}>
      <div className="flex h-10 min-w-0 items-center justify-between gap-2.5 rounded-popover bg-mist px-3">
        <code className="min-w-0 truncate text-label text-primary">{value}</code>
        <button
          type="button"
          aria-describedby={labelId}
          onClick={() => void copy()}
          className="shrink-0 cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
        >
          {copied ? t("states.copied") : t("actions.copy")}
        </button>
      </div>
    </SettingsField>
  );
};
