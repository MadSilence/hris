import {
  ACTION_ORDER, EMPTY_CELL, FIELD_ACTIONS, isLegalName, LEGAL_NAME,
  type FieldAccessCell, type FieldAccessDraft, type FieldActionLevel,
} from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import type { AttributeGroup } from "@/models/attribute";
import type { FieldDTO } from "@/models/user/fields";

export const FIELD_COLUMNS = ["own", "reports", "company"] as const;
export type FieldColumn = (typeof FIELD_COLUMNS)[number];

/** `wide`: everyone below, not only direct reports. */
export type FieldBox = { level: FieldActionLevel; wide: boolean };
const NOTHING: FieldBox = { level: "NONE", wide: false };

const over = (a: FieldActionLevel, b: FieldActionLevel) => ACTION_ORDER[a] > ACTION_ORDER[b];
const top = (a: FieldActionLevel, b: FieldActionLevel) => (over(b, a) ? b : a);
const least = (a: FieldActionLevel, b: FieldActionLevel) => (over(a, b) ? b : a);
const cellOf = (draft: FieldAccessDraft, id: string): FieldAccessCell => draft[id] ?? EMPTY_CELL;

const own = (cell: FieldAccessCell, column: FieldColumn): FieldBox => {
  if (column === "own") return { level: cell.SELF, wide: false };
  if (column === "company") return { level: cell.COMPANY, wide: false };
  const level = top(cell.DIRECT_REPORTS, cell.ALL_REPORTS);
  return { level, wide: level !== "NONE" && cell.ALL_REPORTS === level };
};

const higher = (a: FieldBox, b: FieldBox): FieldBox =>
  (over(b.level, a.level) ? b : over(a.level, b.level) ? a : { level: a.level, wide: a.wide || b.wide });

/** What the role gives here, Whole company counted in every column. */
const givenIn = (draft: FieldAccessDraft, id: string, column: FieldColumn): FieldBox =>
  higher(own(cellOf(draft, id), column), column === "company" ? NOTHING : own(cellOf(draft, id), "company"));

/** The least this box can say: what everyone has, and what Whole company gives. */
export const fieldFloor = (draft: FieldAccessDraft, base: FieldAccessDraft, id: string, column: FieldColumn): FieldBox =>
  higher(givenIn(base, id, column), column === "company" ? NOTHING : own(cellOf(draft, id), "company"));

export const fieldBox = (draft: FieldAccessDraft, base: FieldAccessDraft, id: string, column: FieldColumn): FieldBox =>
  higher(givenIn(draft, id, column), givenIn(base, id, column));

/** Whether the role gives more here than everyone has. */
export const fieldAdds = (draft: FieldAccessDraft, base: FieldAccessDraft, id: string, column: FieldColumn): boolean => {
  const mine = givenIn(draft, id, column);
  const all = givenIn(base, id, column);
  return over(mine.level, all.level) || (mine.level === all.level && mine.wide && !all.wide);
};

export const fieldAddsTo = (draft: FieldAccessDraft, base: FieldAccessDraft, id: string) =>
  FIELD_COLUMNS.some((column) => fieldAdds(draft, base, id, column));

export const everyoneHasField = (base: FieldAccessDraft, id: string) =>
  FIELD_COLUMNS.some((column) => givenIn(base, id, column).level !== "NONE");

export const fieldChanged = (before: FieldAccessDraft, after: FieldAccessDraft, id: string, column: FieldColumn) => {
  const was = cellOf(before, id);
  const is = cellOf(after, id);
  return column === "own"
    ? was.SELF !== is.SELF
    : column === "company"
      ? was.COMPANY !== is.COMPANY
      : was.DIRECT_REPORTS !== is.DIRECT_REPORTS || was.ALL_REPORTS !== is.ALL_REPORTS;
};

const same = (a: FieldBox, b: FieldBox) => a.level === b.level && a.wide === b.wide;

/** Somebody picked this in the box's menu. What everyone has is not given again; going back undoes the change. */
export const pickField = (
  draft: FieldAccessDraft, saved: FieldAccessDraft, base: FieldAccessDraft, id: string, column: FieldColumn, box: FieldBox,
): FieldAccessDraft => {
  const now = fieldBox(draft, base, id, column);
  if (same(now, box)) return draft;
  const cell = cellOf(draft, id);
  const was = cellOf(saved, id);
  const put = (part: Partial<FieldAccessCell>): FieldAccessDraft => ({ ...draft, [id]: { ...cell, ...part } });
  const back = put(
    column === "own" ? { SELF: was.SELF }
      : column === "company" ? { COMPANY: was.COMPANY }
        : { DIRECT_REPORTS: was.DIRECT_REPORTS, ALL_REPORTS: was.ALL_REPORTS },
  );
  if (same(fieldBox(back, base, id, column), box)) return back;
  const floor = fieldFloor(draft, base, id, column);
  const level = over(box.level, floor.level) || (box.wide && !floor.wide) ? box.level : "NONE";
  if (column === "own") return put({ SELF: level });
  if (column === "company") return put({ COMPANY: level });
  return put({
    DIRECT_REPORTS: level,
    // Turning "everyone below" off takes it from them; a new level only keeps them from having more than it.
    ALL_REPORTS: box.wide ? level : now.wide ? "NONE" : least(cell.ALL_REPORTS, level),
  });
};

/** What a box's menu offers, from least to most: only one's own change can wait for approval, and not of every field. */
export const levelsOf = (field: FieldDTO, column: FieldColumn): readonly FieldActionLevel[] =>
  isLegalName(field.id)
    ? column === "own" ? ["VIEW", "ASK", "EDIT"] : []
    : field.configurable === false ? [] : FIELD_ACTIONS.filter((level) => level !== "ASK" || (column === "own" && field.mayAsk));

/** Everybody sees a field with nothing to choose, and a legal name. */
const seenByAll = (field: FieldDTO, box: FieldBox): FieldBox => (field.configurable === false ? higher(box, { level: "VIEW", wide: false }) : box);

export const boxOf = (draft: FieldAccessDraft, base: FieldAccessDraft, field: FieldDTO, column: FieldColumn): FieldBox =>
  seenByAll(field, levelsOf(field, column).length === 0 ? NOTHING : fieldBox(draft, base, field.id, column));

export const floorOf = (draft: FieldAccessDraft, base: FieldAccessDraft, field: FieldDTO, column: FieldColumn): FieldBox =>
  seenByAll(field, fieldFloor(draft, base, field.id, column));

/** A pick in the box of a row: the legal name's one row writes both its fields. */
export const pickIn = (
  draft: FieldAccessDraft, saved: FieldAccessDraft, base: FieldAccessDraft, field: FieldDTO, column: FieldColumn, box: FieldBox,
): FieldAccessDraft => {
  if (!isLegalName(field.id)) return pickField(draft, saved, base, field.id, column, box);
  // Seeing it is no grant, so the least a role can say is nothing.
  const said: FieldBox = box.level === "VIEW" ? NOTHING : box;
  return LEGAL_NAME.reduce((next, id) => pickField(next, saved, base, id, column, said), draft);
};

/** One box's level given to the same column of every other field of its section that can have it. */
export const copyToSection = (
  draft: FieldAccessDraft, saved: FieldAccessDraft, base: FieldAccessDraft, fields: readonly FieldDTO[], from: FieldDTO, column: FieldColumn,
): { draft: FieldAccessDraft; count: number } => {
  const box = boxOf(draft, base, from, column);
  return fields.reduce((sofar, field) => {
    const least = floorOf(sofar.draft, base, field, column);
    const wanted = over(least.level, box.level) ? least : box;
    if (field.id === from.id || !levelsOf(field, column).includes(wanted.level)) return sofar;
    const next = pickIn(sofar.draft, saved, base, field, column, wanted);
    return { draft: next, count: sofar.count + (same(boxOf(sofar.draft, base, field, column), boxOf(next, base, field, column)) ? 0 : 1) };
  }, { draft, count: 0 });
};

export const countFieldChanges = (before: FieldAccessDraft, after: FieldAccessDraft, ids: readonly string[]) =>
  ids.reduce((sum, id) => sum + FIELD_COLUMNS.filter((column) => fieldChanged(before, after, id, column)).length, 0);

export type FieldChange = { id: string; column: FieldColumn; gain: boolean; box: FieldBox };

/** What the people with the role see differently, in the page's order. */
export const fieldChanges = (
  before: FieldAccessDraft, after: FieldAccessDraft, base: FieldAccessDraft, ids: readonly string[],
): FieldChange[] =>
  ids.flatMap((id) => FIELD_COLUMNS.flatMap((column): FieldChange[] => {
    if (!fieldChanged(before, after, id, column)) return [];
    const was = fieldBox(before, base, id, column);
    const is = fieldBox(after, base, id, column);
    if (same(was, is)) return [];
    return [{ id, column, gain: over(is.level, was.level) || (is.level === was.level && is.wide), box: is }];
  }));

/** Everything, for the role that can do everything. */
export const fullFieldDraft = (fields: readonly FieldDTO[]): FieldAccessDraft => {
  const all = FIELD_ACTIONS[FIELD_ACTIONS.length - 1];
  return Object.fromEntries(fields.map((field) => [field.id, { SELF: all, DIRECT_REPORTS: all, ALL_REPORTS: all, COMPANY: all }]));
};

/** `name` is empty for the fields that stand in no section. */
export type FieldSection = { id: string; name: string; section?: AttributeGroup; builtIn?: boolean; fields: FieldDTO[] };

/** The fields as the profile lays them out, the legal name one row; what stands in no section comes last. */
export const fieldSections = (fields: readonly FieldDTO[], groups: readonly AttributeGroup[]): FieldSection[] => {
  const left = new Map(fields.map((field) => [field.id, field]));
  if (left.has(LEGAL_NAME[0])) left.delete(LEGAL_NAME[1]);
  const take = (id: string) => {
    const field = left.get(id);
    left.delete(id);
    return field ? [field] : [];
  };
  const sections = [...groups]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((group): FieldSection => ({
      id: group.id,
      name: group.name,
      section: group,
      fields: [
        ...(group.systemFields ?? []).map((one) => ({ id: one.fieldId, order: one.sortOrder })),
        ...(group.attributes ?? []).map((one) => ({ id: `attr:${one.id}`, order: one.sortOrder })),
      ].sort((a, b) => a.order - b.order).flatMap(({ id }) => take(id)),
    }));
  const rest = [...left.values()];
  return [
    ...sections,
    { id: "built-in", name: "", builtIn: true, fields: rest.filter((field) => field.isSystem) },
    { id: "other", name: "", fields: rest.filter((field) => !field.isSystem) },
  ].filter((section) => section.fields.length > 0);
};
