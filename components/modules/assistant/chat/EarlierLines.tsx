"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { EchoLine } from "../state/useChatEcho";
import { Markdown } from "./Markdown";

/** The chat an editor was opened from, replayed above "Opened from Chat" in the editor's noddo AI window. */
export const EarlierLines: React.FC<{ lines: EchoLine[] }> = ({ lines }) => {
  const t = useTranslations("assistant.panel");
  if (lines.length === 0) return null;
  return (
    <ol className="flex flex-col gap-4" data-slot="earlier-in-chat">
      {lines.map((line) =>
        line.role === "me" ? (
          <li key={line.id} className="flex flex-col">
            <p className="sr-only">{t("earlierYou")}</p>
            <p className="self-end rounded-popover bg-mist px-3 py-2 text-body whitespace-pre-line text-secondary">{line.text}</p>
          </li>
        ) : (
          <li key={line.id} className="flex items-start gap-2">
            <Icon icon={SparklesIcon} size="sm" className="mt-0.5 shrink-0 text-tertiary" />
            <Markdown text={line.text} className="text-secondary" />
          </li>
        ),
      )}
    </ol>
  );
};
