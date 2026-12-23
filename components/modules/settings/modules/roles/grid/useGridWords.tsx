import * as React from "react";
import { useTranslations } from "next-intl";
import type { AccessChange, Who } from "./changes";
import { mutedIn, type AccessDraft, type Box, type OtherPeople } from "./draft";
import { levelsIn, MUTE_KINDS, type Column, type GridRow, type LevelId, type PlainColumn, type RowId } from "./rows";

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
    const hint = (row: RowId, id: LevelId): string => t(`rows.${row}.levels.${id}.hint` as never);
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
      whose: (column: Column) => t(`columns.${column === "team" && ledTeams ? "ledTeams" : column}`),
      shortWhose: (column: Column) => t(`short.${column === "team" && ledTeams ? "ledTeams" : column}`),
      /** What a box says; nothing for no access. */
      box: (row: GridRow, column: PlainColumn, box: Box): string | undefined => {
        if (box.level === 0) return box.blocks ? t("grid.onlyBlocks") : undefined;
        const name = level(levelsIn(row, column)[box.level - 1].id);
        const reach = !box.wide ? name : t(column === "reports" ? "grid.withBelow" : "grid.withSub", { level: name });
        return box.blocks ? t("grid.withBlocks", { level: reach }) : reach;
      },
      muted: (draft: AccessDraft) => {
        const count = mutedIn(draft).length;
        return count > 0 ? t("mute.count", { count, total: MUTE_KINDS.length }) : undefined;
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
