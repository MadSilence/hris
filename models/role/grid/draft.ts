import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import {
  ACCESS_ACTION_RANK, RESOURCE_GROUPS, type AccessAction, type AccessScope, type ResourceCode,
} from "@/models/access";
import type { Segment } from "@/models/segment/Segment";
import type { FilterDTO } from "@/models/user/fields";
import {
  COLUMN_SCOPES, columnsOf, GRID_ROWS, levelsIn, MUTE_KINDS,
  type Column, type Grant, type GridRow, type Level, type MuteKind, type PlainColumn,
} from "./rows";

/** One right as it is stored: on whose records, and who "other people" are. */
export type Held = { scopes: readonly AccessScope[]; segment?: Segment };
/** Every right of a role, by `RESOURCE:ACTION`. A box reads and writes only its own part of it, so what no box shows is kept. */
export type AccessDraft = Readonly<Record<string, Held>>;

/** `level`: 0 is no access, 1 the first of the row's levels. */
export type Box = { level: number; wide: boolean; blocks: boolean };
export const EMPTY_BOX: Box = { level: 0, wide: false, blocks: false };

/** The two values of a condition that stand for the place of whoever has the role. */
export const OWN_PLACE = { "sys:office": "MY_OFFICE", "sys:legal_entity": "MY_LEGAL_ENTITY" } as const;
export type OwnPlaceField = keyof typeof OWN_PLACE;

const keyOf = ([code, action]: Grant) => `${code}:${action}`;
const BLOCK: Grant = ["PEOPLE.PROFILE", "BLOCK"];
const NONE: Held = { scopes: [] };

const RESOURCE_ORDER = RESOURCE_GROUPS.flatMap((group) => group.resources.map((resource) => resource.code));

/** A role that says "same office" by a scope of its own reads as the condition the screen has for it. */
const asCondition = (row: RolePermissionDTO): Held => {
  const places = (Object.entries(OWN_PLACE) as [OwnPlaceField, AccessScope][]).filter(([, scope]) => row.scopes.includes(scope));
  if (places.length !== 1 || row.scopes.includes("CUSTOM")) return { scopes: row.scopes, segment: row.scopeFilters };
  const [field, scope] = places[0];
  return {
    scopes: [...row.scopes.filter((one) => one !== scope), "CUSTOM"],
    segment: { filters: [{ field, op: "in", values: [scope] }], excludeUserIds: [] },
  };
};

/**
 * The Team lead role's team is the teams the person leads, not the ones they are only in: its Team column stands for
 * the one, everybody else's for the other. Swapped both ways, so the scope the column does not show is kept.
 */
const TEAM_SWAP: Partial<Record<AccessScope, AccessScope>> = { MY_TEAM: "LED_TEAMS", LED_TEAMS: "MY_TEAM" };
export const swapTeams = (permissions: readonly RolePermissionDTO[]): RolePermissionDTO[] =>
  permissions.map((row) => ({ ...row, scopes: row.scopes.map((scope) => TEAM_SWAP[scope] ?? scope) }));

export const draftOf = (permissions: readonly RolePermissionDTO[]): AccessDraft =>
  Object.fromEntries(permissions.map((row) => [keyOf([row.resourceCode, row.action]), asCondition(row)]));

/** The rows to save, in one order whatever was clicked first, so two equal drafts are equal here. */
export const permissionsOf = (draft: AccessDraft): RolePermissionDTO[] => {
  const place = (code: string) => {
    const at = RESOURCE_ORDER.indexOf(code as ResourceCode);
    return at < 0 ? RESOURCE_ORDER.length : at;
  };
  return Object.entries(draft)
    .map(([key, held]) => {
      const at = key.lastIndexOf(":");
      const scopes: AccessScope[] = held.scopes.includes("COMPANY") ? ["COMPANY"] : [...new Set(held.scopes)].sort();
      return {
        resourceCode: key.slice(0, at) as ResourceCode,
        action: key.slice(at + 1) as AccessAction,
        scopes,
        ...(scopes.includes("CUSTOM") && held.segment ? { scopeFilters: held.segment } : {}),
      };
    })
    .filter((row) => row.scopes.length > 0)
    .sort((a, b) =>
      place(a.resourceCode) - place(b.resourceCode)
      || a.resourceCode.localeCompare(b.resourceCode)
      || ACCESS_ACTION_RANK[a.action] - ACCESS_ACTION_RANK[b.action]);
};

export const sameDraft = (a: AccessDraft, b: AccessDraft) =>
  a === b || JSON.stringify(permissionsOf(a)) === JSON.stringify(permissionsOf(b));

const scopesOf = (draft: AccessDraft, grant: Grant) => (draft[keyOf(grant)] ?? NONE).scopes;

/** What the box itself says, whatever Whole company adds to it. A part of a level counts as the level: never less than there is. */
export const boxOf = (draft: AccessDraft, row: GridRow, column: PlainColumn): Box => {
  const scopes = COLUMN_SCOPES[column];
  const held = (grant: Grant) => scopesOf(draft, grant).some((scope) => scopes.includes(scope));
  const levels = levelsIn(row, column);
  const level = levels.findLastIndex((one) => one.grants.some(held)) + 1;
  const wide = scopes[1] !== undefined && level > 0
    && levels[level - 1].grants.some((grant) => scopesOf(draft, grant).includes(scopes[1]!));
  return { level, wide, blocks: Boolean(row.blocks) && column !== "own" && held(BLOCK) };
};

const highest = (a: Box, b: Box): Box => ({
  level: Math.max(a.level, b.level),
  // Reaching further only shows where this side is the one that decides the level.
  wide: a.level >= b.level ? a.wide : b.wide && b.level > 0,
  blocks: a.blocks || b.blocks,
});

/** What Whole company gives every other box of its row. */
const fromCompany = (draft: AccessDraft, row: GridRow, column: PlainColumn): Box => {
  if (column === "company") return EMPTY_BOX;
  const company = boxOf(draft, row, "company");
  if (column !== "own" || !row.own) return { ...company, wide: false, blocks: column !== "own" && company.blocks };
  const held = (grant: Grant) => scopesOf(draft, grant).includes("COMPANY");
  return { ...EMPTY_BOX, level: row.own.findLastIndex((one) => one.grants.some(held)) + 1 };
};

/** What the role gives in this box, Whole company counted in. */
export const givenIn = (draft: AccessDraft, row: GridRow, column: PlainColumn): Box =>
  highest(boxOf(draft, row, column), fromCompany(draft, row, column));

/** What everyone has here: the default role, and what needs no role at all. */
export const everyoneIn = (base: AccessDraft, row: GridRow, column: PlainColumn): Box => {
  const box = givenIn(base, row, column);
  return column === "own" && row.ownForEveryone ? { ...box, level: Math.max(box.level, 1) } : box;
};

/** The least a box can say: what everyone has, or what Whole company already gives. */
export const floorIn = (draft: AccessDraft, base: AccessDraft, row: GridRow, column: PlainColumn): Box =>
  highest(everyoneIn(base, row, column), fromCompany(draft, row, column));

const put = (draft: AccessDraft, grant: Grant, held: Held): AccessDraft => {
  const { [keyOf(grant)]: _before, ...rest } = draft;
  return held.scopes.length > 0 ? { ...rest, [keyOf(grant)]: held } : rest;
};

const LEVEL_ACTIONS: readonly AccessAction[] = ["VIEW", "EDIT", "MANAGE"];

/** Rights on the same things that no level names: the server adds them under a higher one, so they go when it does. */
const unsaid = (levels: readonly Level[]): Grant[] => {
  const said = levels.flatMap((one) => one.grants);
  const keys = new Set(said.map(keyOf));
  return [...new Set(said.map(([code]) => code))]
    .flatMap((code) => LEVEL_ACTIONS.map((action): Grant => [code, action]))
    .filter((grant) => !keys.has(keyOf(grant)));
};

export const setBox = (draft: AccessDraft, row: GridRow, column: PlainColumn, box: Box): AccessDraft => {
  const scopes = COLUMN_SCOPES[column];
  const scope = (box.wide && scopes[1]) || scopes[0];
  const give = (next: AccessDraft, grant: Grant, given: boolean) => {
    const before = next[keyOf(grant)] ?? NONE;
    const others = before.scopes.filter((one) => !scopes.includes(one));
    return put(next, grant, { ...before, scopes: given ? [...others, scope] : others });
  };
  let next = draft;
  for (const grant of unsaid(levelsIn(row, column))) next = give(next, grant, false);
  levelsIn(row, column).forEach((one, at) => one.grants.forEach((grant) => {
    next = give(next, grant, at < box.level);
  }));
  return row.blocks && column !== "own" ? give(next, BLOCK, box.blocks) : next;
};

/** What was saved in this box, put back right for right. */
const restoreBox = (draft: AccessDraft, saved: AccessDraft, row: GridRow, column: PlainColumn): AccessDraft => {
  const scopes = COLUMN_SCOPES[column];
  const levels = levelsIn(row, column);
  const grants = [...levels.flatMap((one) => one.grants), ...unsaid(levels), ...(row.blocks && column !== "own" ? [BLOCK] : [])];
  return grants.reduce((next, grant) => {
    const now = next[keyOf(grant)] ?? NONE;
    return put(next, grant, {
      ...now,
      scopes: [
        ...now.scopes.filter((one) => !scopes.includes(one)),
        ...scopesOf(saved, grant).filter((one) => scopes.includes(one)),
      ],
    });
  }, draft);
};

const same = (a: Box, b: Box) => a.level === b.level && a.wide === b.wide && a.blocks === b.blocks;

/** What people with the role can do in this box, whoever gave it. */
export const effectiveIn = (draft: AccessDraft, base: AccessDraft, row: GridRow, column: PlainColumn): Box =>
  highest(givenIn(draft, row, column), everyoneIn(base, row, column));

/** Somebody picked this in the box's menu. Picking what everyone has gives nothing; going back undoes the change. */
export const pickBox = (
  draft: AccessDraft, saved: AccessDraft, base: AccessDraft, row: GridRow, column: PlainColumn, box: Box,
): AccessDraft => {
  if (same(effectiveIn(draft, base, row, column), box)) return draft;
  const back = restoreBox(draft, saved, row, column);
  if (same(effectiveIn(back, base, row, column), box)) return back;
  const floor = floorIn(draft, base, row, column);
  return setBox(draft, row, column, {
    level: box.level > floor.level || (box.wide && !floor.wide) ? box.level : 0,
    wide: box.wide && !(floor.wide && box.level <= floor.level),
    blocks: box.blocks && !floor.blocks,
  });
};

/** Everything there is, for the role that can do everything. */
export const fullDraft = (): AccessDraft =>
  GRID_ROWS.reduce<AccessDraft>((draft, row) => {
    if (row.mute) return MUTE_KINDS.reduce((next, { id }) => setMuted(next, id, true), draft);
    return columnsOf(row).reduce((next, column) => (column === "other"
      ? next
      : setBox(next, row, column, { level: levelsIn(row, column).length, wide: false, blocks: Boolean(row.blocks) })), draft);
  }, {});

/** The conditions of "other people", one entry a level; the last one of Profiles is blocking. */
export type OtherPeople = readonly (Segment | undefined)[];

const otherGrants = (row: GridRow): (readonly Grant[])[] => [
  ...row.levels.map((one) => one.grants),
  ...(row.blocks ? [[BLOCK]] : []),
];
const sameSegment = (a: Segment | undefined, b: Segment | undefined) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export const otherOf = (draft: AccessDraft, row: GridRow): OtherPeople => {
  if (!row.people) return [];
  const found = otherGrants(row).map((grants) => {
    const held = grants.map((grant) => draft[keyOf(grant)]).find((one) => one?.scopes.includes("CUSTOM"));
    return held && (held.segment ?? { filters: [], excludeUserIds: [] });
  });
  // The server writes a level's conditions into the levels under it; said once, at the level they were given.
  return found.map((segment, at) =>
    segment && at < row.levels.length && found.slice(at + 1, row.levels.length).some((higher) => sameSegment(higher, segment))
      ? undefined
      : segment);
};

export const setOther = (draft: AccessDraft, row: GridRow, other: OtherPeople): AccessDraft => {
  let next = draft;
  for (const grant of unsaid(row.levels)) {
    const { segment: _before, scopes } = next[keyOf(grant)] ?? NONE;
    next = put(next, grant, { scopes: scopes.filter((scope) => scope !== "CUSTOM") });
  }
  otherGrants(row).forEach((grants, at) => {
    const segment = other[at]?.filters.length ? other[at] : undefined;
    grants.forEach((grant) => {
      const { segment: _before, scopes } = next[keyOf(grant)] ?? NONE;
      const others = scopes.filter((scope) => scope !== "CUSTOM");
      next = put(next, grant, segment ? { scopes: [...others, "CUSTOM"], segment } : { scopes: others });
    });
  });
  return next;
};

/** Whether a condition stands for a place of the person who has the role, so nobody can say beforehand whom it reaches. */
export const dependsOnHolder = (filters: readonly FilterDTO[]) =>
  filters.some((filter) => {
    const own = OWN_PLACE[filter.field as OwnPlaceField];
    return own !== undefined && (filter.value === own || Boolean(filter.values?.includes(own)));
  });

export const mutedIn = (draft: AccessDraft): MuteKind[] =>
  MUTE_KINDS.filter(({ code }) => scopesOf(draft, [code, "MANAGE"]).length > 0).map(({ id }) => id);

export const setMuted = (draft: AccessDraft, kind: MuteKind, on: boolean): AccessDraft =>
  put(draft, [MUTE_KINDS.find(({ id }) => id === kind)!.code, "MANAGE"], { scopes: on ? ["COMPANY"] : [] });

const more = (a: Box, b: Box) => a.level > b.level || (a.level === b.level && a.wide && !b.wide) || (a.blocks && !b.blocks);

/** Whether the role gives anything in this box that not everyone has. */
export const addsIn = (draft: AccessDraft, base: AccessDraft, row: GridRow, column: Column): boolean => {
  if (row.mute) return mutedIn(draft).some((kind) => !mutedIn(base).includes(kind));
  if (column === "other") return otherOf(draft, row).some(Boolean);
  return more(givenIn(draft, row, column), everyoneIn(base, row, column));
};

export const addsTo = (draft: AccessDraft, base: AccessDraft, row: GridRow) =>
  columnsOf(row).some((column) => addsIn(draft, base, row, column));

export const everyoneHasSome = (base: AccessDraft, row: GridRow) =>
  row.mute
    ? mutedIn(base).length > 0
    : columnsOf(row).some((column) => column !== "other" && everyoneIn(base, row, column).level > 0);

/** Whether the box itself was changed; what Whole company changes in the others is its own change. */
export const changedIn = (before: AccessDraft, after: AccessDraft, row: GridRow, column: Column): boolean => {
  if (row.mute) return mutedIn(before).join() !== mutedIn(after).join();
  if (column === "other") return JSON.stringify(otherOf(before, row)) !== JSON.stringify(otherOf(after, row));
  const was = givenIn(before, row, column);
  const is = givenIn(after, row, column);
  const up = more(is, was);
  const down = more(was, is);
  if (!up && !down) return false;
  if (up && down) return true;
  // Whole company moved it: the change is shown there.
  const byCompany = fromCompany(after, row, column);
  const wasByCompany = fromCompany(before, row, column);
  return up ? more(is, byCompany) : more(was, wasByCompany);
};

export const countChanges = (before: AccessDraft, after: AccessDraft) =>
  GRID_ROWS.reduce((sum, row) => sum + columnsOf(row).filter((column) => changedIn(before, after, row, column)).length, 0);
