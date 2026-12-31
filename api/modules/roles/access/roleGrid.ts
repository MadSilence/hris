import {
  boxOf, changedIn, draftOf, effectiveIn, otherOf, pickBox, swapTeams, type AccessDraft, type Box,
} from "@/components/modules/settings/modules/roles/grid/draft";
import {
  columnsOf, GRID_ROWS, levelsIn, type GridRow, type LevelId, type PlainColumn, type RowId,
} from "@/components/modules/settings/modules/roles/grid/rows";
import { catalogueFor } from "@/i18n/catalogue";
import type { Role } from "@/models/role/Role";
import type { RolePermissionDTO } from "../dto/RolePermissionsDTO";

/**
 * A role's access in the words of its own page — a thing, whose, a level — for whoever reads or drafts it as text.
 * The page's grid is the one model of it: what a box may hold and how it is stored is decided there.
 */

/** Whose records, with the two boxes that may reach further said apart. */
export const GRID_WHO = ["own", "reports", "reportsBelow", "team", "department", "departmentSub", "company"] as const;
export type GridWho = (typeof GRID_WHO)[number];

const COLUMN: Record<GridWho, { column: PlainColumn; wide: boolean }> = {
  own: { column: "own", wide: false },
  reports: { column: "reports", wide: false },
  reportsBelow: { column: "reports", wide: true },
  team: { column: "team", wide: false },
  department: { column: "department", wide: false },
  departmentSub: { column: "department", wide: true },
  company: { column: "company", wide: false },
};

/** What a role can be given at all: not the owner's own, not Admin's own, not the notifications' ticks. */
const GIVEN_ROWS = GRID_ROWS.filter((row) => !row.mute && !row.ownerOnly && !row.adminOnly);
export const GRID_THINGS: readonly RowId[] = GIVEN_ROWS.map((row) => row.id);
export const GRID_LEVELS: readonly (LevelId | "none")[] = [
  "none",
  ...new Set(GIVEN_ROWS.flatMap((row) => [...row.levels, ...(row.own ?? [])].map((level) => level.id))),
];

/** One box to set. */
export type GridGive = { thing: RowId; who: GridWho; level: LevelId | "none" };

const rowOf = (id: RowId): GridRow | undefined => GIVEN_ROWS.find((row) => row.id === id);
const words = () => catalogueFor("en").roles;
export const thingName = (id: RowId): string => words().rows[id].label;

/** Whose, as a key of the roles catalogue: a team lead's team is the teams they lead. */
export const whoKey = (who: GridWho, role: Pick<Role, "isTeamLead">): keyof ReturnType<typeof words>["columns"] =>
  who === "team" && role.isTeamLead ? "ledTeams" : who;

/** Why a box cannot be set, in English for the model; null when every one can. */
export const givesProblem = (gives: readonly GridGive[]): string | null => {
  for (const { thing, who, level } of gives) {
    const row = rowOf(thing);
    if (!row) return `No role can be given "${thing}".`;
    const { column } = COLUMN[who];
    if (!columnsOf(row).includes(column)) {
      return row.people
        ? `${thingName(thing)} has nothing to give over a person's own.`
        : `${thingName(thing)} is one for the whole company: use who "company".`;
    }
    const levels = levelsIn(row, column).map((one) => one.id);
    if (level !== "none" && !levels.includes(level)) return `${thingName(thing)} has these levels there: none, ${levels.join(", ")}.`;
  }
  return null;
};

export const accessOf = (role: Pick<Role, "isTeamLead">, permissions: readonly RolePermissionDTO[]): AccessDraft =>
  draftOf(role.isTeamLead ? swapTeams(permissions) : permissions);

/** @param base what everyone has: a box set to it holds nothing of its own */
export const withGives = (saved: AccessDraft, base: AccessDraft, gives: readonly GridGive[]): AccessDraft =>
  gives.reduce<AccessDraft>((draft, { thing, who, level }) => {
    const row = rowOf(thing);
    if (!row) return draft;
    const { column, wide } = COLUMN[who];
    const at = level === "none" ? 0 : levelsIn(row, column).findIndex((one) => one.id === level) + 1;
    return pickBox(draft, saved, base, row, column, { level: at, wide: wide && at > 0, blocks: at > 0 && effectiveIn(draft, base, row, column).blocks });
  }, saved);

const sideOf = (row: GridRow, column: PlainColumn, box: Box): { who: GridWho; level: LevelId | "none" } => ({
  who: box.wide ? (column === "reports" ? "reportsBelow" : "departmentSub") : column,
  level: box.level === 0 ? "none" : levelsIn(row, column)[box.level - 1].id,
});

const plainColumns = (row: GridRow) => columnsOf(row).filter((column): column is PlainColumn => column !== "other");

export type GridChange = { thing: RowId; from: ReturnType<typeof sideOf>; to: ReturnType<typeof sideOf> };

/** Every box that says something else after than before, everyone's counted in. */
export const gridChanges = (before: AccessDraft, after: AccessDraft, base: AccessDraft): GridChange[] =>
  GRID_ROWS.filter((row) => !row.mute).flatMap((row) =>
    plainColumns(row)
      .filter((column) => changedIn(before, after, row, column))
      .map((column) => ({
        thing: row.id,
        from: sideOf(row, column, effectiveIn(before, base, row, column)),
        to: sideOf(row, column, effectiveIn(after, base, row, column)),
      }))
      .filter(({ from, to }) => from.level !== to.level || from.who !== to.who));

/** What a role itself gives, box by box, in the page's English words. */
export const spokenAccess = (role: Pick<Role, "isTeamLead">, permissions: readonly RolePermissionDTO[]) => {
  const draft = accessOf(role, permissions);
  const { columns, levels } = words();
  return GRID_ROWS.filter((row) => !row.mute).flatMap((row) => [
    ...plainColumns(row).flatMap((column) => {
      const box = boxOf(draft, row, column);
      if (box.level === 0 && !box.blocks) return [];
      const { who, level } = sideOf(row, column, box);
      return [{
        what: thingName(row.id),
        whose: columns[whoKey(who, role)],
        level: levels[level],
        ...(box.blocks ? { alsoBlocksAndResetsPasswords: true } : {}),
      }];
    }),
    ...otherOf(draft, row).flatMap((segment, at) =>
      (segment && at < row.levels.length ? [{ what: thingName(row.id), whose: columns.other, level: levels[row.levels[at].id] }] : [])),
  ]);
};
