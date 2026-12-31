import {
  AttributeType,
  attributeIdOf,
  attributeKey,
  isUniqueType,
  type Attribute,
  type AttributeGroup,
  type AttributeGroupKey,
  type ProfileSystemField,
} from "@/models/attribute";
import {
  keyFromLabel,
  parseObjectFields,
  serializeObjectFields,
  type ObjectFieldDef,
} from "@/models/attribute/objectFields";
import type { ProfileFields, ProfileFieldsFieldRequest, ProfileFieldsRequest } from "@/models/attribute/profileFields";
import { putListOver, putOver } from "@/lib/changedFields";
import { isTagColor, type TagColor } from "@/lib/theme/tags";

export type DraftOption = { key: string; id: string | null; value: string; color: TagColor | null };

export type DraftField = {
  key: string;
  /** Null for a field that is not saved yet. */
  id: string | null;
  /** Empty for a built-in field: the screen names it by its id. */
  name: string;
  /** Null for a built-in field, whose kind the screen knows. */
  type: AttributeType | null;
  systemKey: string | null;
  builtIn: boolean;
  canHide: boolean;
  canRequire: boolean;
  block: number;
  required: boolean;
  hidden: boolean;
  sensitive: boolean;
  isUnique: boolean;
  hint: string;
  decScale: number | null;
  unit: string;
  currency: string | null;
  hideYear: boolean;
  minSelect: number | null;
  maxSelect: number | null;
  options: DraftOption[];
  /** What a group of fields holds. */
  subFields: DraftSubField[];
};

export type DraftSubField = {
  key: string;
  /** The key its values are stored under; empty for one not saved yet. */
  storedAs: string;
  name: string;
  type: AttributeType;
  required: boolean;
  builtIn: boolean;
  options: DraftOption[];
  /** A choice that also keeps the person's own words. */
  ownWords?: boolean;
};

export type DraftSection = {
  key: string;
  id: string | null;
  systemKey: AttributeGroupKey | null;
  name: string;
  icon: string | null;
  sensitive: boolean;
  hidden: boolean;
  fields: DraftField[];
};

export type Draft = { version: number; sections: DraftSection[] };

/** Laid out by the product: their fields stay in place and no other comes in. */
export const isFixedSection = (section: Pick<DraftSection, "systemKey">): boolean =>
  section.systemKey === "EMERGENCY" || section.systemKey === "PUBLIC_PROFILE" || section.systemKey === "ACCOUNT";

/** One of noddo's own that the product does not stand on: hidden with its fields, never deleted. */
export const canHideSection = (section: DraftSection): boolean =>
  section.systemKey !== null && !isFixedSection(section) && section.fields.every((field) => !field.builtIn || field.canHide);

let made = 0;
/** A key for something that has no id yet. */
export const newKey = (): string => `new-${++made}`;

export const newOption = (value = "", color: TagColor | null = null): DraftOption => ({ key: newKey(), id: null, value, color });

export const newSubField = (name = "", type: AttributeType = AttributeType.TEXT): DraftSubField => ({
  key: newKey(),
  storedAs: "",
  name,
  type,
  required: false,
  builtIn: false,
  options: [],
});

const BLANK: Omit<DraftField, "key" | "name" | "type"> = {
  id: null,
  systemKey: null,
  builtIn: false,
  canHide: false,
  canRequire: true,
  block: 0,
  required: false,
  hidden: false,
  sensitive: false,
  isUnique: false,
  hint: "",
  decScale: null,
  unit: "",
  currency: null,
  hideYear: false,
  minSelect: null,
  maxSelect: null,
  options: [],
  subFields: [],
};

/** What a kind of field cannot do without: a choice its first option, a group its first field. */
export const contentsFor = (type: AttributeType): Pick<DraftField, "options" | "subFields"> => ({
  options: takesOptions(type) ? [newOption()] : [],
  subFields: type === AttributeType.OBJECT ? [newSubField()] : [],
});

export const newField = (name: string, type: AttributeType, more: Partial<DraftField> = {}): DraftField => ({
  ...BLANK,
  key: newKey(),
  name,
  type,
  ...contentsFor(type),
  ...more,
});

export const takesOptions = (type: AttributeType | null): boolean =>
  type === AttributeType.SELECT || type === AttributeType.MULTI_SELECT;

// ── Reading the page ───────────────────────────────────────────────────────────────────────────

// Keyed by position: a key made anew at each read would make an untouched draft look changed.
const wordOptions = (words: string[] | undefined, owner: string): DraftOption[] =>
  (words ?? []).map((value, index) => ({ key: `${owner}:${index}`, id: null, value, color: null }));

const subFieldOf = (field: ObjectFieldDef): DraftSubField => ({
  key: field.key,
  storedAs: field.key,
  name: field.label,
  type: field.type,
  required: field.required ?? false,
  builtIn: field.builtIn ?? false,
  options: wordOptions(field.options, field.key),
  ownWords: field.ownWords,
});

const attributeField = (attribute: Attribute): DraftField => ({
  key: attributeKey(attribute.id),
  id: attributeKey(attribute.id),
  name: attribute.name,
  type: attribute.type,
  systemKey: attribute.systemKey ?? null,
  builtIn: attribute.isSystem,
  canHide: attribute.isSystem,
  canRequire: true,
  block: attribute.block ?? 0,
  required: attribute.required ?? false,
  hidden: attribute.hidden ?? false,
  sensitive: attribute.sensitive ?? false,
  isUnique: attribute.isUnique,
  hint: attribute.description ?? "",
  decScale: attribute.decScale,
  unit: attribute.unit ?? "",
  currency: attribute.currency ?? null,
  hideYear: attribute.dateHideYear ?? false,
  minSelect: attribute.minSelect ?? null,
  maxSelect: attribute.maxSelect ?? null,
  options: [...(attribute.options ?? [])]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((option) => ({
      key: option.id,
      id: option.id,
      value: option.value,
      color: isTagColor(option.color) ? option.color : null,
    })),
  subFields: attribute.type === AttributeType.OBJECT ? parseObjectFields(attribute.objectFields).map(subFieldOf) : [],
});

const systemField = (field: ProfileSystemField): DraftField => ({
  ...BLANK,
  key: field.fieldId,
  id: field.fieldId,
  name: "",
  type: null,
  builtIn: true,
  canHide: field.canHide,
  canRequire: field.canRequire,
  block: field.block,
  required: field.required,
  hidden: field.hidden,
});

const sectionOf = (group: AttributeGroup): DraftSection => ({
  key: group.id,
  id: group.id,
  systemKey: group.systemKey ?? null,
  name: group.name,
  icon: group.icon ?? null,
  sensitive: group.sensitive ?? false,
  hidden: group.hidden ?? false,
  fields: [
    ...group.attributes.map((attribute) => ({ order: attribute.sortOrder, field: attributeField(attribute) })),
    ...(group.systemFields ?? []).map((field) => ({ order: field.sortOrder, field: systemField(field) })),
  ]
    .sort((a, b) => a.order - b.order)
    .map((row) => row.field),
});

export const draftOf = (page: ProfileFields): Draft => ({
  version: page.version,
  sections: [...page.sections].sort((a, b) => a.sortOrder - b.sortOrder).map(sectionOf),
});

// ── Sending it back ────────────────────────────────────────────────────────────────────────────

const trimmed = (text: string): string | null => text.trim() || null;

/** `held` are the keys the group is saved with: a field removed here still has people's values under its key. */
const objectFieldsOf = (subFields: DraftSubField[], held: string[]): string => {
  const taken = [...held, ...subFields.map((field) => field.storedAs).filter(Boolean)];
  return serializeObjectFields(
    subFields.map((field, index) => {
      const key = field.storedAs || keyFromLabel(field.name, taken);
      if (!field.storedAs) taken.push(key);
      return {
        key,
        label: field.name,
        type: field.type,
        sortOrder: index,
        required: field.required,
        builtIn: field.builtIn,
        options: field.options.map((option) => option.value),
      };
    }),
  );
};

const fieldRequest = (field: DraftField, block: number, held: string[]): ProfileFieldsFieldRequest => ({
  id: field.id,
  name: field.type === null ? null : field.name.trim(),
  type: field.type,
  block,
  required: field.required,
  hidden: field.hidden,
  sensitive: field.sensitive,
  isUnique: field.isUnique,
  hint: trimmed(field.hint),
  decScale: field.decScale,
  unit: trimmed(field.unit),
  currency: field.currency,
  hideYear: field.hideYear,
  minSelect: field.minSelect,
  maxSelect: field.maxSelect,
  options: takesOptions(field.type)
    ? field.options
        .filter((option) => option.id || option.value.trim())
        .map(({ id, value, color }) => ({ id, value: value.trim(), color }))
    : null,
  objectFields: field.type === AttributeType.OBJECT ? objectFieldsOf(field.subFields, held) : null,
});

/** Named one by one: the server keeps an option it is not told about, which a colleague may have added since. */
const optionsGone = (draft: Draft, stored: Draft): string[] => {
  const kept = new Map(draft.sections.flatMap((section) =>
    section.fields.map((field) => [field.key, new Set(field.options.map((option) => option.id))] as const)));
  return stored.sections
    .flatMap((section) => section.fields)
    .flatMap((field) => field.options.flatMap((option) => (option.id && kept.get(field.key)?.has(option.id) === false ? option.id : [])));
};

export const requestOf = (draft: Draft, stored: Draft): ProfileFieldsRequest => {
  const sections = new Set(draft.sections.map((section) => section.id));
  const fields = new Set(draft.sections.flatMap((section) => section.fields.map((field) => field.id)));
  const gone = stored.sections.filter((section) => !sections.has(section.id));
  const held = new Map(stored.sections.flatMap((section) =>
    section.fields.map((field) => [field.key, field.subFields.map((one) => one.storedAs)] as const)));
  return {
    version: draft.version,
    sections: draft.sections.map((section) => ({
      id: section.id,
      name: section.name.trim(),
      icon: section.icon,
      sensitive: section.sensitive,
      hidden: section.hidden,
      fields: section.fields.map((field) => fieldRequest(field, field.block, held.get(field.key) ?? [])),
    })),
    deletedSections: gone.flatMap((section) => section.id ?? []),
    // A deleted section takes its own fields with it.
    deletedFields: stored.sections
      .filter((section) => !gone.includes(section))
      .flatMap((section) => section.fields)
      .filter((field) => !fields.has(field.id))
      .flatMap((field) => attributeIdOf(field.id) ?? []),
    deletedOptions: optionsGone(draft, stored),
  };
};

// ── What has changed ───────────────────────────────────────────────────────────────────────────

/** How many of `now` have to move to stand as in `before`: all but the longest run that kept its order. */
const movedCount = (before: string[], now: string[]): number => {
  const at = new Map(before.map((key, index) => [key, index]));
  const tails: number[] = [];
  let count = 0;
  for (const key of now) {
    const place = at.get(key);
    if (place === undefined) continue;
    count++;
    const slot = tails.findIndex((tail) => tail >= place);
    if (slot < 0) tails.push(place);
    else tails[slot] = place;
  }
  return count - tails.length;
};

const written = (value: unknown): string => JSON.stringify(value);

/** Fields and sections added, changed, moved or deleted: each counts once. */
export const changeCount = (draft: Draft, stored: Draft): number => {
  const fieldsWere = new Map(
    stored.sections.flatMap((section) => section.fields.map((field) => [field.key, { field, section: section.key }] as const)),
  );
  const sectionsWere = new Map(stored.sections.map((section) => [section.key, section]));
  let count = 0;
  for (const section of draft.sections) {
    const was = sectionsWere.get(section.key);
    if (!was || written({ ...was, fields: 0 }) !== written({ ...section, fields: 0 })) count++;
    const settled: string[] = [];
    for (const field of section.fields) {
      const before = fieldsWere.get(field.key);
      if (!before || before.section !== section.key || written(before.field) !== written(field)) count++;
      else settled.push(field.key);
    }
    if (was) count += movedCount(was.fields.map((field) => field.key), settled);
  }
  const sections = new Set(draft.sections.map((section) => section.key));
  const fields = new Set(draft.sections.flatMap((section) => section.fields.map((field) => field.key)));
  for (const section of stored.sections) {
    if (!sections.has(section.key)) count++;
    else count += section.fields.filter((field) => !fields.has(field.key)).length;
  }
  return count;
};

/** What was changed here, over what somebody else saved meanwhile. A field moved or changed here stays so. */
export const moveOnto = (theirs: Draft, from: Draft, mine: Draft): Draft => {
  const placed = (draft: Draft) =>
    new Map(draft.sections.flatMap((section) => section.fields.map((field) => [field.key, { field, section: section.key }] as const)));
  const [now, was, here] = [placed(theirs), placed(from), placed(mine)];
  const bare = (section: DraftSection): DraftSection => ({ ...section, fields: [] });
  const sections = putListOver(theirs.sections.map(bare), from.sections.map(bare), mine.sections.map(bare), (one) => one.key);
  const homeOf = (key: string): string | undefined => {
    const [old, own] = [was.get(key), here.get(key)];
    if (own && old?.section !== own.section) return own.section;
    return now.get(key)?.section;
  };
  const fieldsIn = (draft: Draft, key: string) => draft.sections.find((section) => section.key === key)?.fields ?? [];
  return {
    version: theirs.version,
    sections: sections.map((section) => {
      const own = fieldsIn(mine, section.key);
      const fields = putListOver(fieldsIn(theirs, section.key), fieldsIn(from, section.key), own, (one) => one.key);
      return {
        ...section,
        fields: fields.flatMap((field) => {
          if (homeOf(field.key) !== section.key) return [];
          const [their, old, mineNow] = [now.get(field.key)?.field, was.get(field.key)?.field, here.get(field.key)?.field];
          // Dropped by them: there is nothing left to change.
          if (old && !their) return [];
          return their && old && mineNow ? putOver(their, old, mineNow) : field;
        }),
      };
    }),
  };
};

// ── What is wrong ──────────────────────────────────────────────────────────────────────────────

export type Problem = "nameRequired" | "nameTaken" | "optionsRequired" | "optionTaken" | "subFieldRequired" | "subFieldTaken";

const twice = (words: string[]): boolean => {
  const lower = words.map((word) => word.trim().toLowerCase()).filter(Boolean);
  return new Set(lower).size !== lower.length;
};

const optionsProblem = (options: DraftOption[]): Problem | null => {
  if (!options.some((option) => option.value.trim()) || options.some((option) => option.id && !option.value.trim())) {
    return "optionsRequired";
  }
  return twice(options.map((option) => option.value)) ? "optionTaken" : null;
};

/** The field of a group a problem of the group stands on, by key. */
export const wrongSubField = (fields: DraftSubField[]): string | null => {
  const seen = new Set<string>();
  for (const one of fields) {
    const name = one.name.trim().toLowerCase();
    if (!name || seen.has(name) || (one.type === AttributeType.SELECT && optionsProblem(one.options))) return one.key;
    seen.add(name);
  }
  return null;
};

const fieldProblem = (field: DraftField): Problem | null => {
  if (takesOptions(field.type)) {
    const problem = optionsProblem(field.options);
    if (problem) return problem;
  }
  if (field.type !== AttributeType.OBJECT) return null;
  if (field.subFields.length === 0 || field.subFields.some((one) => !one.name.trim())) return "subFieldRequired";
  if (twice(field.subFields.map((one) => one.name))) return "subFieldTaken";
  for (const one of field.subFields) {
    const problem = one.type === AttributeType.SELECT ? optionsProblem(one.options) : null;
    if (problem) return problem;
  }
  return null;
};

/** The first thing wrong with each section and field, by key, in the page's order. */
export const problemsOf = (draft: Draft): Map<string, Problem> => {
  const problems = new Map<string, Problem>();
  const sections = new Set<string>();
  // A name is one field's across the whole company, whatever its section.
  const names = new Set<string>();
  for (const section of draft.sections) {
    const name = section.name.trim().toLowerCase();
    if (!name) problems.set(section.key, "nameRequired");
    else if (sections.has(name)) problems.set(section.key, "nameTaken");
    sections.add(name);
    for (const field of section.fields) {
      if (field.type === null) continue;
      const own = field.name.trim().toLowerCase();
      const problem = !own ? "nameRequired" : names.has(own) ? "nameTaken" : fieldProblem(field);
      names.add(own);
      if (problem) problems.set(field.key, problem);
    }
  }
  return problems;
};

// ── Changing it ────────────────────────────────────────────────────────────────────────────────

const inSection = (draft: Draft, key: string, change: (section: DraftSection) => DraftSection): Draft => ({
  ...draft,
  sections: draft.sections.map((section) => (section.key === key ? change(section) : section)),
});

export const changeSection = (draft: Draft, key: string, part: Partial<DraftSection>): Draft =>
  inSection(draft, key, (section) => ({ ...section, ...part }));

export const changeField = (draft: Draft, key: string, part: Partial<DraftField>): Draft => ({
  ...draft,
  sections: draft.sections.map((section) =>
    section.fields.some((field) => field.key === key)
      ? { ...section, fields: section.fields.map((field) => (field.key === key ? { ...field, ...part } : field)) }
      : section),
});

/** Another kind for a field that is not saved yet: what the old kind held goes, what the new one needs comes. */
export const withType = (field: DraftField, type: AttributeType): Partial<DraftField> => {
  if (takesOptions(field.type) && takesOptions(type)) return { type, minSelect: null, maxSelect: null };
  return {
    type,
    ...contentsFor(type),
    isUnique: field.isUnique && isUniqueType(type),
    decScale: null,
    unit: "",
    currency: null,
    hideYear: false,
    minSelect: null,
    maxSelect: null,
  };
};

export const addFields = (draft: Draft, sectionKey: string, fields: DraftField[]): Draft =>
  inSection(draft, sectionKey, (section) => ({
    ...section,
    fields: [...section.fields, ...fields.map((field) => ({ ...field, block: section.fields.at(-1)?.block ?? 0 }))],
  }));

export const addSection = (draft: Draft, section: Partial<DraftSection> & { name: string }): Draft => ({
  ...draft,
  sections: [
    ...draft.sections,
    { key: newKey(), id: null, systemKey: null, icon: null, sensitive: false, hidden: false, fields: [], ...section },
  ],
});

export const removeField = (draft: Draft, key: string): Draft => ({
  ...draft,
  sections: draft.sections.map((section) =>
    section.fields.some((field) => field.key === key)
      ? { ...section, fields: section.fields.filter((field) => field.key !== key) }
      : section),
});

/** Right after the original, under a name of its own. */
export const duplicateField = (draft: Draft, key: string, name: string): { draft: Draft; key: string } => {
  const copyKey = newKey();
  return {
    key: copyKey,
    draft: {
      ...draft,
      sections: draft.sections.map((section) => {
        const at = section.fields.findIndex((field) => field.key === key);
        if (at < 0) return section;
        const field = section.fields[at];
        const copy: DraftField = {
          ...field,
          key: copyKey,
          id: null,
          systemKey: null,
          name,
          options: field.options.map((option) => ({ ...option, key: newKey(), id: null })),
          subFields: field.subFields.map((one) => ({
            ...one,
            key: newKey(),
            storedAs: "",
            builtIn: false,
            options: one.options.map((option) => ({ ...option, key: newKey() })),
          })),
        };
        return { ...section, fields: [...section.fields.slice(0, at + 1), copy, ...section.fields.slice(at + 1)] };
      }),
    },
  };
};

/** A section dropped into: at its end, wherever its last block is. */
export const sectionDropId = (sectionKey: string): string => `section:${sectionKey}`;

/** `over` is a field's key or a section's {@link sectionDropId}. A section the product lays out, or a hidden one, gives and takes nothing. */
export const moveField = (draft: Draft, key: string, over: string): Draft => {
  if (key === over) return draft;
  const from = draft.sections.find((section) => section.fields.some((field) => field.key === key));
  const to = draft.sections.find(
    (section) => sectionDropId(section.key) === over || section.fields.some((field) => field.key === over));
  if (!from || !to || isFixedSection(from) || isFixedSection(to) || from.hidden || to.hidden) return draft;
  const field = from.fields.find((one) => one.key === key)!;
  const target = to.fields.findIndex((one) => one.key === over);
  const block = (target < 0 ? to.fields.at(-1)?.block : to.fields[target].block) ?? 0;
  const rest = to.fields.filter((one) => one.key !== key);
  const place = target < 0 ? rest.length : target;
  const fields = [...rest.slice(0, place), { ...field, block }, ...rest.slice(place)];
  return {
    ...draft,
    sections: draft.sections.map((section) => {
      if (section === to) return { ...section, fields };
      return section === from ? { ...section, fields: section.fields.filter((one) => one.key !== key) } : section;
    }),
  };
};

/** Takes a section out. A field that came to it from another section goes back there rather than away with it. */
export const removeSection = (draft: Draft, stored: Draft, key: string): Draft => {
  const section = draft.sections.find((one) => one.key === key);
  if (!section) return draft;
  const home = new Map(stored.sections.flatMap((one) => one.fields.map((field) => [field.key, one.key] as const)));
  const without: Draft = { ...draft, sections: draft.sections.filter((one) => one.key !== key) };
  const employment = without.sections.find((one) => one.systemKey === "EMPLOYMENT")?.key;
  return section.fields.reduce((next, field) => {
    const back = home.get(field.key);
    if (!back || (back === key && !field.builtIn)) return next;
    const place = next.sections.some((one) => one.key === back) ? back : employment;
    return place ? addFields(next, place, [field]) : next;
  }, without);
};

/** The fields that would be deleted with the section. */
export const fieldsGoneWith = (draft: Draft, stored: Draft, key: string): number => {
  const left = new Set(removeSection(draft, stored, key).sections.flatMap((section) => section.fields.map((field) => field.key)));
  return draft.sections.find((section) => section.key === key)?.fields.filter((field) => !left.has(field.key)).length ?? 0;
};

export const namesOf = (draft: Draft): string[] =>
  draft.sections.flatMap((section) => section.fields.map((field) => field.name).filter(Boolean));

/** The name if it is free, or else the first free of the others offered. */
export const freeName = (taken: string[], name: string, others: (attempt: number) => string): string => {
  const used = new Set(taken.map((one) => one.trim().toLowerCase()));
  if (!used.has(name.trim().toLowerCase())) return name;
  for (let attempt = 1; ; attempt++) {
    const next = others(attempt);
    if (!used.has(next.trim().toLowerCase())) return next;
  }
};
