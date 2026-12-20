"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AddIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useSkillSuggestions } from "../../hooks";
import { sameSkill, type SkillTag } from "../../lib";
import { SuggestField, type SuggestRow } from "./SuggestField";

/** The longest skill name the server takes. */
const SKILL_NAME_MAX = 60;

/**
 * Good at in Edit: a field that suggests the company's skills with how many people have each, and — for somebody who
 * may — "Add “{text}” as a new skill" when what is typed is no skill yet. The tags under it each have ×.
 */
export const SkillPicker: React.FC<{
  id?: string;
  value: SkillTag[];
  onChange: (value: SkillTag[]) => void;
  canAddSkills: boolean;
}> = ({ id, value, onChange, canAddSkills }) => {
  const t = useTranslations("publicProfile");
  const [text, setText] = React.useState("");
  const suggestions = useSkillSuggestions(text, true);
  const term = text.trim();

  const has = (name: string, skillId?: string) =>
    value.some((tag) => (skillId && tag.id === skillId) || sameSkill(tag.name, name));

  const add = (tag: SkillTag) => {
    if (!has(tag.name, tag.id ?? undefined)) onChange([...value, tag]);
    setText("");
  };

  const found = term ? (suggestions.data ?? []) : [];
  const rows: SuggestRow[] = found
    .filter((s) => !has(s.name, s.id))
    .map((s) => ({
      key: s.id,
      label: s.name,
      hint: s.people == null ? undefined : t("edit.people", { count: s.people }),
      onPick: () => add({ id: s.id, name: s.name }),
    }));
  const isKnown = found.some((s) => sameSkill(s.name, term)) || has(term);
  const last: SuggestRow[] =
    term && canAddSkills && !isKnown && !suggestions.isFetching
      ? [{ key: "new", label: t("edit.addNewSkill", { text: term }), icon: AddIcon, action: true, onPick: () => add({ id: null, name: term }) }]
      : [];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-label text-secondary">{t("edit.addSkill")}</label>
        <SuggestField
          id={id}
          value={text}
          onValueChange={(next) => setText(next.slice(0, SKILL_NAME_MAX))}
          rows={rows}
          last={last}
          ariaLabel={t("edit.addSkill")}
        />
      </div>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-x-1.5 gap-y-2">
          {value.map((tag) => (
            <li
              key={tag.id ?? `new:${tag.name}`}
              className="inline-flex h-[30px] max-w-full items-center gap-1 rounded-pill border border-field bg-card pr-2 pl-[13px] text-label text-primary"
            >
              <span className="truncate">{tag.name}</span>
              <button
                type="button"
                aria-label={t("edit.removeSkill", { skill: tag.name })}
                onClick={() => onChange(value.filter((other) => other !== tag))}
                className="flex size-5 shrink-0 items-center justify-center rounded-pill text-tertiary hover:bg-subtle hover:text-primary"
              >
                <Icon icon={Cancel01Icon} className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
