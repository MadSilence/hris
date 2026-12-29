"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AddIcon, ArrowDown01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Icon } from "@/components/desact/icon";
import { fieldClasses, Input } from "@/components/desact/input";
import { useDisplayLanguage } from "@/lib/date";
import { cn } from "@/lib/cn";
import { rowKey } from "@/lib/rowKey";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, getCatalogOptions } from "@/models/attribute/managedCatalogs";
import { LANGUAGE_LEVELS, type LanguageLevel } from "@/models/publicProfile";
import { useLevelLabel } from "./SpeaksColumn";
import type { LanguageRow } from "./languageRow";

const menuTrigger = (empty: boolean) =>
  cn(fieldClasses, "inline-flex h-9 items-center justify-between gap-2 px-2.5 text-left", empty && "text-tertiary");

/** One language from the catalogue, searched by the reader's words; languages already listed are not offered. */
const LanguageMenu: React.FC<{ value: string | null; taken: string[]; onChange: (value: string) => void }> = ({
  value,
  taken,
  onChange,
}) => {
  const t = useTranslations("publicProfile");
  const language = useDisplayLanguage();
  const [search, setSearch] = React.useState("");
  const options = React.useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return getCatalogOptions(AttributeType.LANGUAGE, language)
      .filter((o) => o.value === value || !taken.includes(o.value))
      .filter((o) => !term || o.label.toLocaleLowerCase().includes(term) || o.value.toLowerCase().includes(term))
      .map((o) => ({ value: o.value, label: o.label }));
  }, [language, search, taken, value]);

  return (
    <ChoiceMenu<string | null>
      label={t("edit.language")}
      options={options}
      value={value}
      onChange={(next) => next && onChange(next)}
      onOpenChange={(open) => !open && setSearch("")}
      className="max-h-80 overflow-y-auto"
      search={
        <Input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("edit.searchLanguage")}
          aria-label={t("edit.searchLanguage")}
        />
      }
      trigger={
        <button type="button" aria-label={t("edit.language")} className={cn(menuTrigger(!value), "w-[126px] @max-[1240px]/page:w-full")}>
          <span className="truncate">{value ? catalogLabel(AttributeType.LANGUAGE, value, language) : t("edit.pickOne")}</span>
          <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
        </button>
      }
    />
  );
};

const LevelMenu: React.FC<{ value: LanguageLevel | null; onChange: (value: LanguageLevel) => void }> = ({ value, onChange }) => {
  const t = useTranslations("publicProfile");
  const levelLabel = useLevelLabel();
  return (
    <ChoiceMenu<LanguageLevel | null>
      label={t("edit.level")}
      options={LANGUAGE_LEVELS.map((level) => ({ value: level, label: levelLabel(level) }))}
      value={value}
      onChange={(next) => next && onChange(next)}
      trigger={
        <button type="button" aria-label={t("edit.level")} className={cn(menuTrigger(!value), "w-[205px] @max-[1240px]/page:w-full")}>
          <span className="truncate">{value ? levelLabel(value) : t("edit.pickOne")}</span>
          <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
        </button>
      }
    />
  );
};

/** Speaks in Edit: a language and its level per row, × to remove, "Add language" for a new row. */
export const LanguagesEditor: React.FC<{ value: LanguageRow[]; onChange: (value: LanguageRow[]) => void }> = ({
  value,
  onChange,
}) => {
  const t = useTranslations("publicProfile");
  const set = (key: string, patch: Partial<LanguageRow>) =>
    onChange(value.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  return (
    <div className="flex flex-col gap-2">
      {value.map((row) => (
        <div key={row.key} className="flex items-center gap-2">
          <div className="flex min-w-0 items-center gap-2 @max-[1240px]/page:flex-1 @max-[1240px]/page:flex-col">
            <LanguageMenu
              value={row.language}
              taken={value.filter((r) => r.key !== row.key && r.language).map((r) => r.language!)}
              onChange={(language) => set(row.key, { language })}
            />
            <LevelMenu value={row.level} onChange={(level) => set(row.key, { level })} />
          </div>
          <button
            type="button"
            aria-label={t("edit.removeLanguage")}
            onClick={() => onChange(value.filter((r) => r.key !== row.key))}
            className="flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
          >
            <Icon icon={Cancel01Icon} size="sm" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { key: rowKey(), language: null, level: null }])}
        className="inline-flex items-center gap-1.5 self-start text-label text-accent-text hover:underline"
      >
        <Icon icon={AddIcon} size="sm" />
        {t("edit.addLanguage")}
      </button>
    </div>
  );
};
