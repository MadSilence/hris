"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** The report editor's noddo AI before anything is asked: the chat's start, with three examples. */
export const ReportAiStart: React.FC<{ onAsk: (prompt: string) => void }> = ({ onAsk }) => {
  const t = useTranslations("reportEditor.ai");
  return (
    <div className="flex min-h-full flex-col justify-end gap-4">
      <span className="flex size-14 items-center justify-center rounded-card bg-accent-subtle">
        <Icon icon={AiMagicIcon} size="lg" className="size-8 text-accent" />
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-dialog-title text-primary">{t("title")}</h3>
        <p className="text-body text-tertiary">{t("line")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["one", "two", "three"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onAsk(t(`examples.${key}`))}
            className="h-8 rounded-pill border border-field bg-card px-3 text-label text-secondary outline-none hover:bg-subtle hover:text-primary focus-visible:shadow-focus"
          >
            {t(`examples.${key}`)}
          </button>
        ))}
      </div>
    </div>
  );
};
