"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useDisplayLanguage } from "@/lib/date";
import { cn } from "@/lib/cn";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel } from "@/models/attribute/managedCatalogs";
import { isLanguageLevel, LANGUAGE_LEVELS, type SpokenLanguage } from "@/models/publicProfile";

/** Five bars filled up to the level — the level's place among the five. */
export const LanguageBars: React.FC<{ level: string }> = ({ level }) => {
  const filled = isLanguageLevel(level) ? LANGUAGE_LEVELS.indexOf(level) + 1 : 0;
  return (
    <span aria-hidden className="flex gap-1">
      {LANGUAGE_LEVELS.map((l, i) => (
        <span key={l} className={cn("h-1.5 w-11 rounded-control", i < filled ? "bg-accent" : "bg-accent-muted")} />
      ))}
    </span>
  );
};

export const useLevelLabel = () => {
  const t = useTranslations("publicProfile");
  return (level: string) => (isLanguageLevel(level) ? t(`levels.${level}`) : level);
};

export const SpeaksColumn: React.FC<{ languages: SpokenLanguage[] }> = ({ languages }) => {
  const language = useDisplayLanguage();
  const levelLabel = useLevelLabel();
  return (
    <ul className="flex flex-col gap-4">
      {languages.map((l) => (
        <li key={l.language} className="flex flex-col gap-1.5">
          <span className="flex items-baseline justify-between gap-3">
            <span className="truncate text-body font-medium text-primary">
              {catalogLabel(AttributeType.LANGUAGE, l.language, language)}
            </span>
            {l.level && <span className="shrink-0 text-label font-normal text-secondary">{levelLabel(l.level)}</span>}
          </span>
          {l.level && <LanguageBars level={l.level} />}
        </li>
      ))}
    </ul>
  );
};
