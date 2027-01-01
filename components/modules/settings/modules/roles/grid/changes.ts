import type { Messages } from "@/i18n/messages";
import {
  changedIn, effectiveIn, mutedIn, otherOf, type AccessDraft, type Box,
} from "@/models/role/grid/draft";
import { columnsOf, GRID_ROWS, levelsIn, type LevelId, type MuteKind, type PlainColumn, type RowId } from "@/models/role/grid/rows";

export type Who = keyof Messages["roles"]["review"]["who"];

/** One line of the review: what people with the role gain or lose. */
export type AccessChange =
  | { kind: "level"; gain: boolean; row: RowId; level: LevelId; own: boolean; who: Who; left?: LevelId }
  | { kind: "blocks"; gain: boolean; who: Who }
  | { kind: "conditions"; gain: boolean; row: RowId }
  | { kind: "mute"; gain: boolean; mute: MuteKind };

const WHO: Record<PlainColumn, Who> = {
  own: "own", reports: "reports", team: "team", department: "department", company: "company",
};
const WIDE: Partial<Record<PlainColumn, { all: Who; more: Who }>> = {
  reports: { all: "reportsBelow", more: "below" },
  department: { all: "departmentSub", more: "sub" },
};
const reach = (column: PlainColumn, box: Box): Who => (box.wide && WIDE[column]?.all) || WHO[column];

/** Everything that differs, in the order of the grid. */
export const accessChanges = (before: AccessDraft, after: AccessDraft, base: AccessDraft): AccessChange[] =>
  GRID_ROWS.flatMap((row): AccessChange[] => {
    if (row.mute) {
      const had = mutedIn(before);
      const has = mutedIn(after);
      return [
        ...has.filter((mute) => !had.includes(mute)).map((mute) => ({ kind: "mute", gain: true, mute }) as const),
        ...had.filter((mute) => !has.includes(mute)).map((mute) => ({ kind: "mute", gain: false, mute }) as const),
      ];
    }
    return columnsOf(row).flatMap((column): AccessChange[] => {
      if (!changedIn(before, after, row, column)) return [];
      if (column === "other") {
        const count = (draft: AccessDraft) => otherOf(draft, row).filter(Boolean).length;
        return [{ kind: "conditions", gain: count(after) >= count(before), row: row.id }];
      }
      const was = effectiveIn(before, base, row, column);
      const is = effectiveIn(after, base, row, column);
      const levels = levelsIn(row, column);
      const own = column === "own";
      const lines: AccessChange[] = [];
      if (is.level > was.level) {
        lines.push({ kind: "level", gain: true, row: row.id, level: levels[is.level - 1].id, own, who: reach(column, is) });
      } else if (is.level < was.level) {
        lines.push({
          kind: "level", gain: false, row: row.id, level: levels[was.level - 1].id, own, who: reach(column, was),
          ...(is.level > 0 ? { left: levels[is.level - 1].id } : {}),
        });
      } else if (is.wide !== was.wide && is.level > 0) {
        lines.push({ kind: "level", gain: is.wide, row: row.id, level: levels[is.level - 1].id, own, who: WIDE[column]!.more });
      }
      if (is.blocks !== was.blocks) lines.push({ kind: "blocks", gain: is.blocks, who: reach(column, is.blocks ? is : was) });
      return lines;
    });
  });
