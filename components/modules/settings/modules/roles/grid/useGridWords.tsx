"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { AccessChange, Who } from "./changes";
import { mutedIn, type AccessDraft, type Box, type OtherPeople } from "@/models/role/grid/draft";
import { levelsIn, MUTE_KINDS, type Column, type GridRow, type LevelId, type MuteKind, type PlainColumn, type RowId } from "@/models/role/grid/rows";

const bold = (chunks: React.ReactNode) => <b className="font-semibold text-primary">{chunks}</b>;

/** Whether the Team column stands for the teams the person leads: on the Team lead role. */
export const LedTeams = React.createContext(false);

/** The grid said in words: a box, a level, a change. */
export const useGridWords = (led?: boolean) => {
  const inLed = React.useContext(LedTeams);
  const ledTeams = led ?? inLed;
  const t = useTranslations("roles");
  return React.useMemo(() => {
    const level = (id: LevelId) => t(`levels.${id}`);
    const label = (row: RowId) => t(`rows.${row}.label`);
    // Every row has its own levels, more pairs than the key type can hold; the catalogue test asks for each.
    const about = (row: RowId): string | undefined => (t.has(`rows.${row}.about` as never) ? t(`rows.${row}.about` as never) : undefined);
    const hint = (row: RowId, id: LevelId): string | undefined =>
      (t.has(`rows.${row}.levels.${id}.hint` as never) ? t(`rows.${row}.levels.${id}.hint` as never) : undefined);
    const whose = (column: Column) => t(`columns.${column === "team" && ledTeams ? "ledTeams" : column}`);
    /** What a box says of its level; nothing for no access. */
    const levelOf = (row: GridRow, column: PlainColumn, box: Box): string | undefined =>
      (box.level === 0 ? undefined : level(levelsIn(row, column)[box.level - 1].id));
    const withBlocks = (box: Box, name: string | undefined) =>
      (!box.blocks ? name : name ? t("grid.withBlocks", { level: name }) : t("grid.onlyBlocks"));
    const change = (one: AccessChange): React.ReactNode => {
      const who = (id: Who) => t(`review.who.${id === "team" && ledTeams ? "ledTeams" : id}`);
      switch (one.kind) {
        case "level": {
          const key = `rows.${one.row}.levels.${one.level}.${one.gain ? "gain" : "loss"}${one.own ? "Own" : ""}`;
          return (
            <>
              {t.rich(key as never, { who: who(one.who), b: bold } as never)}
              {one.left && <span className="text-secondary"> {t("review.only", { level: level(one.left) })}</span>}
            </>
          );
        }
        case "blocks":
          return t.rich(one.gain ? "review.blocksGain" : "review.blocksLoss", { who: who(one.who), b: bold });
        case "conditions":
          return t.rich("review.conditions", { row: label(one.row), b: bold });
        case "mute":
          return t.rich(one.gain ? "mute.gain" : "mute.loss", { kind: t(`mute.kinds.${one.mute}.label`), b: bold });
      }
    };
    return {
      level,
      label,
      about,
      hint,
      change,
      whose,
      /** What a box says; nothing for no access. */
      box: (row: GridRow, column: PlainColumn, box: Box): string | undefined => {
        const name = levelOf(row, column, box);
        return withBlocks(box, name && box.wide ? t(column === "reports" ? "grid.withBelow" : "grid.withSub", { level: name }) : name);
      },
      /** The same where the page has no columns: whose, then the level. */
      boxOfWhom: (row: GridRow, column: PlainColumn, box: Box): string | undefined => {
        const name = withBlocks(box, levelOf(row, column, box));
        const wide = box.wide && (column === "reports" ? "reportsBelow" : column === "department" ? "departmentSub" : null);
        return name && t("compare.cell", { whose: wide ? t(`columns.${wide}`) : whose(column), level: name });
      },
      /** Which notifications people may turn off, everyone's counted in. */
      muted: (draft: AccessDraft, base: AccessDraft) => {
        const off = new Set([...mutedIn(draft), ...mutedIn(base)]);
        const on = MUTE_KINDS.filter(({ id }) => !off.has(id));
        const name = (id: MuteKind) => t(`mute.kinds.${id}.label`);
        if (off.size === 0) return undefined;
        if (on.length === 0) return t("mute.all");
        if (on.length === 1) return t("mute.allBut", { kind: name(on[0].id) });
        return MUTE_KINDS.filter(({ id }) => off.has(id)).map(({ id }) => name(id)).join(", ");
      },
      /** "Sees, requests": the levels somebody else has here. */
      otherLevels: (row: GridRow, other: OtherPeople) =>
        other
          .flatMap((segment, at) => (segment ? [at < row.levels.length ? level(row.levels[at].id) : t("other.blocks")] : []))
          .map((name, at) => (at === 0 ? name : name.toLocaleLowerCase()))
          .join(", "),
    };
  }, [t, ledTeams]);
};
