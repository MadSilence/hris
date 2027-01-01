"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BoxMenu, type BoxCheck } from "./BoxMenu";
import { addsIn, changedIn, effectiveIn, everyoneIn, floorIn, mutedIn, pickBox, setMuted, type AccessDraft } from "@/models/role/grid/draft";
import { GridBox } from "./GridBox";
import { levelsIn, MUTE_KINDS, type GridRow, type PlainColumn } from "@/models/role/grid/rows";
import { useGridWords } from "./useGridWords";

type Props = {
  row: GridRow;
  column: PlainColumn;
  draft: AccessDraft;
  saved: AccessDraft;
  base: AccessDraft;
  readOnly: boolean;
  /** Whether the role is Admin, which alone can be given some of the rows. */
  admin?: boolean;
  /** Nobody gives this role less or more than it says, so nothing in it is "what everyone has". */
  whole?: boolean;
  /** Words with no boxes. */
  plain?: boolean;
  onChange: (draft: AccessDraft) => void;
  /** Over the menu's levels — whose they are, where the page has no columns for it. */
  heading?: string;
  name?: string;
  text?: string;
};

/** A box of the access grid and the menu that opens under it. */
export const AccessBox: React.FC<Props> = (props) =>
  props.row.mute ? <MuteBox {...props} />
    : props.row.ownerOnly && effectiveIn(props.draft, props.base, props.row, props.column).level === 0 ? <NotGiven words="grid.ownerOnly" />
    : props.row.adminOnly && !props.admin && effectiveIn(props.draft, props.base, props.row, props.column).level === 0 ? <NotGiven words="grid.adminOnly" />
    : <LevelBox {...props} />;

/** Said, not offered: this role cannot be given it. */
const NotGiven: React.FC<{ words: "grid.ownerOnly" | "grid.adminOnly" }> = ({ words }) => (
  <span className="flex min-h-8 items-center text-hint text-tertiary">{useTranslations("roles")(words)}</span>
);

const LevelBox: React.FC<Props> = ({ row, column, draft, saved, base, readOnly, whole, plain, onChange, heading, name, text }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const box = effectiveIn(draft, base, row, column);
  const says = words.box(row, column, box);
  const tone = !says ? "none" : whole || addsIn(draft, base, row, column) ? "given" : "everyone";
  const floor = floorIn(draft, base, row, column);
  const levels = levelsIn(row, column);
  const pick = (next: Partial<typeof box>) => onChange(pickBox(draft, saved, base, row, column, { ...box, ...next }));

  const checks: BoxCheck[] = [];
  if (column === "reports" && box.level > 0) {
    checks.push({ id: "below", label: t("grid.below"), hint: t("grid.belowHint"), checked: box.wide, onChange: (wide) => pick({ wide }) });
  }
  if (column === "department" && box.level > 0) {
    checks.push({ id: "sub", label: t("grid.subDepartments"), checked: box.wide, onChange: (wide) => pick({ wide }) });
  }
  if (row.blocks && column !== "own") {
    checks.push({ id: "blocks", label: t("grid.blocks"), checked: box.blocks, onChange: (blocks) => pick({ blocks }) });
  }
  // What Whole company or everyone already has at this level cannot be taken away here, so it is not offered.
  const offered = checks.filter((check) => (check.id === "blocks" ? !floor.blocks : box.level > floor.level || !floor.level));
  const options = [
    ...(floor.level === 0 ? [{ value: 0, label: t("levels.none") }] : []),
    ...levels.flatMap((level, at) =>
      at + 1 < floor.level
        ? []
        : [{
            value: at + 1,
            label: words.level(level.id),
            hint: at + 1 !== floor.level
              ? words.hint(row.id, level.id)
              : everyoneIn(base, row, column).level === floor.level ? t("grid.everyoneHas") : t("grid.companyHas"),
          }]),
  ];
  const fixed = readOnly || (options.length < 2 && offered.length === 0);
  const drawn = (
    <GridBox
      name={name ?? t("grid.box", { row: words.label(row.id), whose: words.whose(column), level: says ?? t("levels.none") })}
      tone={tone}
      text={text ?? says}
      changed={changedIn(saved, draft, row, column)}
      fixed={fixed}
      plain={plain}
    />
  );
  if (fixed) return drawn;
  return (
    <BoxMenu
      heading={heading}
      options={options}
      value={box.level}
      onPick={(level) => pick({ level, wide: level > 0 && box.wide })}
      checks={offered}
    >
      {drawn}
    </BoxMenu>
  );
};

const MuteBox: React.FC<Props> = ({ row, column, draft, saved, base, readOnly, whole, plain, onChange, name }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const everyone = mutedIn(base);
  const muted = mutedIn(draft);
  const text = words.muted(draft, base);
  const drawn = (
    <GridBox
      name={name ?? t("grid.box", { row: words.label(row.id), whose: words.whose(column), level: text ?? t("levels.none") })}
      tone={!text ? "none" : whole || addsIn(draft, base, row, column) ? "given" : "everyone"}
      text={text}
      changed={changedIn(saved, draft, row, column)}
      fixed={readOnly}
      plain={plain}
    />
  );
  if (readOnly) return drawn;
  return (
    <BoxMenu
      heading={t("mute.title")}
      options={[]}
      value={0}
      onPick={() => undefined}
      checks={MUTE_KINDS.map(({ id }) => ({
        id,
        label: t(`mute.kinds.${id}.label`),
        hint: everyone.includes(id)
          ? t("grid.everyoneHas")
          : t.has(`mute.kinds.${id}.about` as never) ? t(`mute.kinds.${id}.about` as never) : undefined,
        checked: muted.includes(id) || everyone.includes(id),
        onChange: (on) => !everyone.includes(id) && onChange(setMuted(draft, id, on)),
      }))}
    >
      {drawn}
    </BoxMenu>
  );
};
