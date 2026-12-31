"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { TemplateField } from "@/models/documentTemplates";
import { FIELD_GROUPS, isOwnField, useFieldLabel } from "../hooks";

/** Every field a text may use, by what it is about, with a search over them. */
export const FieldList: React.FC<{ fields: TemplateField[]; autoFocus?: boolean; onPick: (key: string) => void }> = ({ fields, autoFocus, onPick }) => {
  const t = useTranslations("documentTemplates");
  const label = useFieldLabel();
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLocaleLowerCase();
  const has = new Set(fields.map((f) => f.key));
  const groups: { id: (typeof FIELD_GROUPS)[number]["id"] | "own"; keys: string[] }[] = [
    ...FIELD_GROUPS.map((g) => ({ id: g.id, keys: g.keys.filter((key) => has.has(key)) })),
    { id: "own" as const, keys: fields.map((f) => f.key).filter(isOwnField) },
  ];
  const shown = groups
    .map((g) => ({ ...g, keys: g.keys.filter((key) => !q || label(key).toLocaleLowerCase().includes(q)) }))
    .filter((g) => g.keys.length > 0);

  return (
    <>
      <div className="flex h-9 shrink-0 items-center gap-2 rounded-control border border-strong bg-card px-3 focus-within:border-accent focus-within:shadow-focus">
        <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
        <input
          autoFocus={autoFocus}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          aria-label={t("block.findField")}
          placeholder={t("block.findField")}
          className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
        />
      </div>
      {shown.map((g) => (
        <div key={g.id} role="group" aria-label={t(`group.${g.id}`)} className="flex flex-col gap-2">
          <span aria-hidden className="text-hint font-medium text-tertiary">
            {t(`group.${g.id}`)}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {g.keys.map((key) => (
              <button
                key={key}
                type="button"
                // The text keeps its cursor: the field goes where it stands.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onPick(key)}
                className="h-7 max-w-full truncate rounded-control border border-field bg-card px-2.5 text-label text-primary outline-none hover:border-strong hover:bg-subtle focus-visible:shadow-focus"
              >
                {label(key)}
              </button>
            ))}
          </div>
        </div>
      ))}
      {shown.length === 0 && <p className="text-body text-secondary">{t("block.noFields")}</p>}
    </>
  );
};
