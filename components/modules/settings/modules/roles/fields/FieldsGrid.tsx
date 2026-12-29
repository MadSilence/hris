"use client";

import * as React from "react";
import { PencilEdit02Icon, Settings01Icon, SquareLock02Icon, UserIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { ACTION_ORDER, FIELD_ACTIONS, type FieldAccessDraft } from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { sectionIcon } from "@/lib/sectionIcons";
import type { FieldDTO } from "@/models/user/fields";
import { BoxMenu } from "../grid/BoxMenu";
import { GridBox } from "../grid/GridBox";
import { GridCell, GridGroup, GridHead, GridLine, GridSheet } from "../grid/GridParts";
import { COLUMN_ICON } from "../grid/rows";
import { useGridWords } from "../grid/useGridWords";
import { FIELD_LEVEL, type RoleGrid } from "../page/useRoleGrid";
import {
  everyoneHasField, FIELD_COLUMNS, fieldAdds, fieldAddsTo, fieldBox, fieldChanged, fieldFloor, pickField,
  type FieldColumn, type FieldSection,
} from "./fieldGrid";

type View = "can" | "every";
const LEVEL_ICON: readonly (IconSvgElement | null)[] = [null, ViewIcon, PencilEdit02Icon, Settings01Icon];
const LevelIcon: React.FC<{ level: number }> = ({ level }) => {
  const icon = LEVEL_ICON[level];
  return icon && <Icon icon={icon} size="sm" className="size-3.5" />;
};

/** Which profile fields a role sees and changes, and whose. */
export const FieldsGrid: React.FC<{
  role: string;
  grid: RoleGrid<FieldAccessDraft>;
  sections: FieldSection[];
  readOnly: boolean;
  note?: string;
}> = ({ role, grid, sections, readOnly, note }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const { draft, saved, base } = grid;
  const [view, setView] = React.useState<View>("can");
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<ReadonlySet<string>>(new Set());

  const word = query.trim().toLocaleLowerCase();
  const every = sections.flatMap((section) => section.fields);
  const adds = every.filter((field) => fieldAddsTo(draft, base, field.id));
  const nothingYet = adds.length === 0 && !every.some((field) => fieldAddsTo(saved, base, field.id));
  const shown = (field: FieldDTO) =>
    word
      ? nameOf(field).toLocaleLowerCase().includes(word)
      : view === "every"
        || (nothingYet ? field.configurable === false || everyoneHasField(base, field.id) : fieldAddsTo(draft, base, field.id) || fieldAddsTo(saved, base, field.id));
  const listed = sections
    .map((section) => ({ ...section, fields: section.fields.filter(shown) }))
    .filter((section) => section.fields.length > 0);

  return (
    <GridSheet
      find={t("fields.find")}
      query={query}
      onQuery={setQuery}
      tracks="minmax(180px,1fr) repeat(3,96px)"
      minWidth={620}
      className="max-w-[800px]"
      tools={
        <SegmentedControl<View>
          fill={false}
          aria-label={t("fields.find")}
          value={view}
          onChange={setView}
          options={[{ value: "can", label: t("fields.can", { role }) }, { value: "every", label: t("fields.every") }]}
        />
      }
      note={note ?? (view === "can" && nothingYet && !word ? t("fields.none", { role }) : undefined)}
      noteIsHint={!note}
      head={FIELD_COLUMNS.map((column) => <GridHead key={column} icon={COLUMN_ICON[column]} label={words.whose(column)} />)}
      instead={word && listed.length === 0 && (
        <div className="border-t border-divider">
          <NoResults title={t("grid.nothing", { query: query.trim() })} hint={t("fields.nothingHint")} />
        </div>
      )}
      foot={view === "every" || word ? undefined : nothingYet ? (
        <Button type="button" variant="link" size="sm" className="text-accent-text" onClick={() => setView("every")}>{t("fields.every")}</Button>
      ) : t("fields.foot", { count: adds.length, total: every.length })}
    >
      {listed.map((section) => {
        const title = section.name || t(section.builtIn ? "fields.builtIn" : "fields.other");
        const shut = !word && folded.has(section.id);
        return (
          <GridGroup
            key={section.id}
            icon={section.section ? sectionIcon(section.section.icon, section.section.systemKey) : UserIcon}
            title={title}
            mark={section.section?.sensitive && <Lock label={t("fields.sensitive")} />}
            count={t("fields.count", { count: section.fields.length })}
            folded={shut}
            foldLabel={t(shut ? "grid.unfold" : "grid.fold", { group: title })}
            onFold={() => setFolded((before) => {
              const next = new Set(before);
              if (!next.delete(section.id)) next.add(section.id);
              return next;
            })}
          >
            {section.fields.map((field, at) => (
              <GridLine
                key={field.id}
                first={at === 0}
                label={
                  <span className="flex items-center gap-2">
                    {nameOf(field)}
                    {field.sensitive && !section.section?.sensitive && <Lock label={t("fields.sensitive")} />}
                  </span>
                }
              >
                {FIELD_COLUMNS.map((column) => (
                  <GridCell key={column}>
                    <Box field={field} column={column} grid={grid} readOnly={readOnly} />
                  </GridCell>
                ))}
              </GridLine>
            ))}
          </GridGroup>
        );
      })}
    </GridSheet>
  );
};

const nameOf = (field: FieldDTO) => field.label ?? field.key;

const Lock: React.FC<{ label: string }> = ({ label }) => (
  <span role="img" aria-label={label} title={label} className="text-secondary"><Icon icon={SquareLock02Icon} size="sm" className="size-3.5" /></span>
);

const Box: React.FC<{ field: FieldDTO; column: FieldColumn; grid: RoleGrid<FieldAccessDraft>; readOnly: boolean }> = ({
  field, column, grid: { draft, saved, base, change }, readOnly,
}) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  // Everyone sees it whatever their role: there is nothing to choose.
  const open = field.configurable === false;
  const box = open ? { level: "VIEW" as const, wide: false } : fieldBox(draft, base, field.id, column);
  const at = ACTION_ORDER[box.level];
  const word = FIELD_LEVEL[at] ? words.level(FIELD_LEVEL[at]!) : undefined;
  const text = word && box.wide ? t("grid.withBelow", { level: word }) : word;
  const floor = fieldFloor(draft, base, field.id, column);
  const least = ACTION_ORDER[floor.level];
  const pick = (next: Partial<typeof box>) => change(pickField(draft, saved, base, field.id, column, { ...box, ...next }));
  const drawn = (
    <GridBox
      name={t("fields.box", { field: nameOf(field), whose: words.whose(column), level: text ?? t("levels.none") })}
      tone={at === 0 ? "none" : !open && fieldAdds(draft, base, field.id, column) ? "given" : "everyone"}
      text={text}
      icon={<LevelIcon level={at} />}
      changed={fieldChanged(saved, draft, field.id, column)}
      fixed={readOnly || open}
    />
  );
  if (readOnly || open) return drawn;
  return (
    <BoxMenu
      options={FIELD_ACTIONS.flatMap((_, level) => (level < least ? [] : [{
        value: level,
        label: FIELD_LEVEL[level] ? words.level(FIELD_LEVEL[level]!) : t("levels.none"),
        icon: <LevelIcon level={level} />,
        ...(level === least && least > 0
          ? { hint: t(ACTION_ORDER[fieldFloor({}, base, field.id, column).level] === least ? "grid.everyoneHas" : "grid.companyHas") }
          : {}),
      }]))}
      value={at}
      onPick={(level) => pick({ level: FIELD_ACTIONS[level], wide: level > 0 && box.wide })}
      checks={column === "reports" && at > least
        ? [{ id: "below", label: t("grid.below"), hint: t("grid.belowHint"), checked: box.wide, onChange: (wide) => pick({ wide }) }]
        : []}
    >
      {drawn}
    </BoxMenu>
  );
};
