"use client";

import * as React from "react";
import { ArrowTurnBackwardIcon, Copy01Icon, PencilEdit02Icon, Settings01Icon, SquareLock02Icon, UserCheck01Icon, UserIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { ACTION_ORDER, isLegalName, type FieldAccessDraft } from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { sectionIcon } from "@/lib/sectionIcons";
import type { Role } from "@/models/role/Role";
import type { FieldDTO } from "@/models/user/fields";
import { BoxMenu } from "../grid/BoxMenu";
import { GridBox } from "../grid/GridBox";
import { GridCell, GridGroup, GridHead, GridLine, GridSheet } from "../grid/GridParts";
import { COLUMN_ICON } from "@/models/role/grid/rows";
import { useFrozen } from "../grid/useFrozen";
import { useGridWords } from "../grid/useGridWords";
import { FIELD_LEVEL, type RoleGrid } from "../page/useRoleGrid";
import {
  boxOf, copyToSection, everyoneHasField, FIELD_COLUMNS, fieldAdds, fieldAddsTo, fieldChanged, floorOf, levelsOf, pickIn,
  type FieldColumn, type FieldSection,
} from "./fieldGrid";

type View = "can" | "every";
const LEVEL_ICON: readonly (IconSvgElement | null)[] = [null, ViewIcon, UserCheck01Icon, PencilEdit02Icon, Settings01Icon];
/** The box picked last, which offers its level to the section; once copied, the draft to go back to. */
type Picked = { field: string; column: FieldColumn; draft: FieldAccessDraft; copied?: { count: number; before: FieldAccessDraft } };

const LevelIcon: React.FC<{ level: number }> = ({ level }) => {
  const icon = LEVEL_ICON[level];
  return icon && <Icon icon={icon} size="sm" className="size-3.5" />;
};

/** Which profile fields a role sees and changes, and whose. */
export const FieldsGrid: React.FC<{
  role: Role;
  grid: RoleGrid<FieldAccessDraft>;
  sections: FieldSection[];
  readOnly: boolean;
  note?: string;
}> = ({ role, grid, sections, readOnly, note }) => {
  const t = useTranslations("roles");
  const tCommon = useTranslations("common");
  const words = useGridWords();
  const { draft, saved, base } = grid;
  const [view, setView] = React.useState<View>("can");
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<ReadonlySet<string>>(new Set());

  const { listed: frozen, refilter } = useFrozen(saved, draft);
  const [picked, setPicked] = React.useState<Picked | null>(null);
  // Saved, dropped or changed elsewhere, the offer has nothing to stand on.
  const offer = picked?.draft === draft ? picked : null;
  const take = (field: FieldDTO, column: FieldColumn, next: FieldAccessDraft) => {
    setPicked({ field: field.id, column, draft: next });
    grid.change(next);
  };
  const copy = (fields: FieldDTO[], from: FieldDTO, column: FieldColumn) => {
    const { draft: next, count } = copyToSection(draft, saved, base, fields, from, column);
    setPicked({ field: from.id, column, draft: next, copied: { count, before: draft } });
    if (count > 0) grid.change(next);
  };
  const goBack = ({ field, column, copied }: Picked) => {
    if (!copied) return;
    setPicked({ field, column, draft: copied.before });
    grid.change(copied.before);
  };

  const nameOf = (field: FieldDTO) => (isLegalName(field.id) ? t("fields.legalName") : field.label ?? field.key);
  const word = query.trim().toLocaleLowerCase();
  const every = sections.flatMap((section) => section.fields);
  const adds = every.filter((field) => fieldAddsTo(draft, base, field.id));
  const own = new Set(every.filter((field) => fieldAddsTo(saved, base, field.id) || fieldAddsTo(frozen, base, field.id)));
  const nothingYet = own.size === 0;
  const shown = (field: FieldDTO) =>
    word
      ? nameOf(field).toLocaleLowerCase().includes(word)
      : view === "every"
        || (nothingYet ? field.configurable === false || everyoneHasField(base, field.id) : own.has(field));
  const listed = sections
    .map((section) => ({ ...section, fields: section.fields.filter(shown) }))
    .filter((section) => section.fields.length > 0);

  return (
    <GridSheet
      find={t("fields.find")}
      query={query}
      onQuery={setQuery}
      tracks="minmax(150px,1fr) repeat(3,96px)"
      minWidth={500}
      className="max-w-[800px]"
      tools={
        <SegmentedControl<View>
          fill={false}
          size="pill"
          aria-label={t("fields.find")}
          value={view}
          onChange={(next) => {
            setView(next);
            refilter();
          }}
          options={[{ value: "can", label: t("fields.can", { role: role.name }) }, { value: "every", label: t("fields.every") }]}
        />
      }
      note={note ?? (view === "can" && nothingYet && !word ? t("fields.none", { role: role.name }) : undefined)}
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
        const whole = sections.find((one) => one.id === section.id)?.fields ?? section.fields;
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
                aside={offer?.field === field.id && whole.length > 1 && (offer.copied ? (
                  <>
                    <span role="status">{offer.copied.count > 0 ? t("fields.copied", { count: offer.copied.count }) : t("fields.copiedNone")}</span>
                    {offer.copied.count > 0 && (
                      <Button type="button" variant="link" size="sm" className="text-accent-text" onClick={() => goBack(offer)}>
                        <Icon icon={ArrowTurnBackwardIcon} size="sm" />
                        {tCommon("actions.undo")}
                      </Button>
                    )}
                  </>
                ) : (
                  <Button type="button" variant="link" size="sm" className="text-accent-text" onClick={() => copy(whole, field, offer.column)}>
                    <Icon icon={Copy01Icon} size="sm" />
                    {t("fields.copy")}
                  </Button>
                ))}
                label={
                  <span className="flex items-center gap-2">
                    {nameOf(field)}
                    {field.sensitive && !section.section?.sensitive && <Lock label={t("fields.sensitive")} />}
                  </span>
                }
              >
                {FIELD_COLUMNS.map((column) => (
                  <GridCell key={column}>
                    <Box field={field} name={nameOf(field)} column={column} grid={grid} readOnly={readOnly} plain={role.systemOwner} onPick={(next) => take(field, column, next)} />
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

const Lock: React.FC<{ label: string }> = ({ label }) => (
  <span role="img" aria-label={label} title={label} className="text-secondary"><Icon icon={SquareLock02Icon} size="sm" className="size-3.5" /></span>
);

const Box: React.FC<{
  field: FieldDTO;
  name: string;
  column: FieldColumn;
  grid: RoleGrid<FieldAccessDraft>;
  readOnly: boolean;
  /** Words with no boxes. */
  plain: boolean;
  onPick: (draft: FieldAccessDraft) => void;
}> = ({ field, name, column, grid: { draft, saved, base }, readOnly, plain, onPick }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  // Everyone sees it whatever their role: there is nothing to choose.
  const levels = levelsOf(field, column);
  const open = levels.length === 0;
  const box = boxOf(draft, base, field, column);
  const at = ACTION_ORDER[box.level];
  const word = FIELD_LEVEL[at] ? words.level(FIELD_LEVEL[at]!) : undefined;
  const text = word && box.wide ? t("grid.withBelow", { level: word }) : word;
  const least = ACTION_ORDER[floorOf(draft, base, field, column).level];
  const pick = (next: Partial<typeof box>) => onPick(pickIn(draft, saved, base, field, column, { ...box, ...next }));
  const drawn = (
    <GridBox
      name={t("fields.box", { field: name, whose: words.whose(column), level: text ?? t("levels.none") })}
      tone={at === 0 ? "none" : !open && fieldAdds(draft, base, field.id, column) ? "given" : "everyone"}
      text={text}
      icon={<LevelIcon level={at} />}
      changed={fieldChanged(saved, draft, field.id, column)}
      fixed={readOnly || open}
      plain={plain}
    />
  );
  if (readOnly || open) return drawn;
  return (
    <BoxMenu
      options={levels.map((one) => ACTION_ORDER[one]).flatMap((level) => (level < least ? [] : [{
        value: level,
        label: level === ACTION_ORDER.ASK ? t("fields.asksToChange") : FIELD_LEVEL[level] ? words.level(FIELD_LEVEL[level]!) : t("levels.none"),
        icon: <LevelIcon level={level} />,
        ...(level === ACTION_ORDER.ASK ? { hint: t("fields.asksHint") } : {}),
        ...(level === least && least > 0
          ? { hint: t(ACTION_ORDER[floorOf({}, base, field, column).level] === least ? "grid.everyoneHas" : "grid.companyHas") }
          : {}),
      }]))}
      value={at}
      onPick={(level) => pick({ level: levels.find((one) => ACTION_ORDER[one] === level), wide: level > 0 && box.wide })}
      checks={column === "reports" && at > least
        ? [{ id: "below", label: t("grid.below"), hint: t("grid.belowHint"), checked: box.wide, onChange: (wide) => pick({ wide }) }]
        : []}
    >
      {drawn}
    </BoxMenu>
  );
};
