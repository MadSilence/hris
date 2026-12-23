import type { IconSvgElement } from "@/components/desact/icon";
import { sectionIcon } from "@/lib/sectionIcons";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { AttributeGroupKey } from "@/models/attribute/systemKeys";
import type { FieldDTO } from "@/models/user/fields";

export type RecordSectionKey = "employment" | "personal" | "emergency" | "payroll" | "bank" | "qualifications" | "account";

/** What the screen calls noddo's sections; the public profile is a tab of its own. */
const SECTION_KEYS: Record<AttributeGroupKey, RecordSectionKey | null> = {
  EMPLOYMENT: "employment",
  PERSONAL: "personal",
  EMERGENCY: "emergency",
  PAYROLL: "payroll",
  BANK_DETAILS: "bank",
  QUALIFICATIONS: "qualifications",
  PUBLIC_PROFILE: null,
  ACCOUNT: "account",
};

/**
 * Rows that are neither a field of the catalogue nor an attribute: values noddo works out about the person. `overtime`
 * is the Payroll block — pay schedule and the overtime rows — drawn as one.
 */
export type DerivedRowKey =
  | "teamLead"
  | "workSchedule"
  | "holidayCalendar"
  | "timeOffPolicies"
  | "probationStatus"
  | "overtime"
  | "lastSalaryReview"
  | "accountStatus"
  | "loginMethod"
  | "lastLogin";

export type RecordRowSpec =
  | { kind: "system"; field: FieldDTO }
  | { kind: "attribute"; attribute: Attribute }
  | { kind: "derived"; key: DerivedRowKey };

export type RecordSectionSpec = {
  id: string;
  /** Null for a section a company made. */
  key: RecordSectionKey | null;
  name: string;
  icon: IconSvgElement;
  /** The rows in groups, a thin line between groups. */
  groups: RecordRowSpec[][];
};

/** A worked-out value has no place of its own in the layout: it stands with the field it is about. */
const WITH_FIELD: Record<string, { before?: DerivedRowKey[]; after?: DerivedRowKey[]; instead?: DerivedRowKey }> = {
  "derived:work_schedule": { instead: "workSchedule", after: ["holidayCalendar", "timeOffPolicies"] },
  "sys:manager": { after: ["teamLead"] },
  "sys:probation_end": { after: ["probationStatus"] },
  "sys:role": { before: ["accountStatus"], after: ["loginMethod"] },
  "sys:two_step": { after: ["lastLogin"] },
};

/** Rows people look for even where the company hides the field they stand by: then they close Employment. */
const ALWAYS_SHOWN: DerivedRowKey[] = ["holidayCalendar", "timeOffPolicies"];

/** Set in the salary settings, so they are not fields of the section; they open it. */
const PAYROLL_FIRST: DerivedRowKey[] = ["overtime", "lastSalaryReview"];

const bySortOrder = <T extends { sortOrder: number }>(items: T[]) => [...items].sort((a, b) => a.sortOrder - b.sortOrder);

/**
 * The tab's sections as the company laid them out in Settings: the sections in their order, each field where it was
 * put, a line where a new block starts. `systemFields` and the groups' attributes are what the reader may see, `derived`
 * the worked-out rows the person's record carries for them; a section left with no rows is not drawn.
 */
export const planRecordSections = (
  systemFields: FieldDTO[],
  groups: AttributeGroup[],
  derived: DerivedRowKey[] = [],
): RecordSectionSpec[] => {
  const fields = new Map(systemFields.map((field) => [field.id, field]));
  const worked = new Set(derived);
  const derivedRows = (keys: DerivedRowKey[] = []): RecordRowSpec[] =>
    keys.filter((key) => worked.has(key)).map((key) => ({ kind: "derived", key }));

  const systemRows = (fieldId: string): RecordRowSpec[] => {
    const beside = WITH_FIELD[fieldId] ?? {};
    const field = fields.get(fieldId);
    fields.delete(fieldId);
    return [
      ...derivedRows(beside.before),
      ...(beside.instead ? derivedRows([beside.instead]) : field ? [{ kind: "system" as const, field }] : []),
      ...derivedRows(beside.after),
    ];
  };

  const sections = bySortOrder(groups).flatMap((group): RecordSectionSpec[] => {
    const key = group.systemKey ? SECTION_KEYS[group.systemKey] : null;
    if (group.systemKey && !key) return [];
    const placed = bySortOrder([
      ...group.attributes.map((attribute) => ({
        sortOrder: attribute.sortOrder,
        block: attribute.block ?? 0,
        rows: [{ kind: "attribute", attribute }] as RecordRowSpec[],
      })),
      ...(group.systemFields ?? []).map((field) => ({
        sortOrder: field.sortOrder,
        block: field.block,
        rows: systemRows(field.fieldId),
      })),
    ]).filter((place) => place.rows.length > 0);

    const blocks: RecordRowSpec[][] = key === "payroll" ? [derivedRows(PAYROLL_FIRST)] : [];
    placed.forEach((place, index) => {
      if (index === 0 || place.block !== placed[index - 1].block) blocks.push([]);
      blocks.at(-1)!.push(...place.rows);
    });
    return [{
      id: key ? `section:${key}` : group.id,
      key,
      name: group.name,
      icon: sectionIcon(group.icon, group.systemKey),
      groups: blocks.filter((rows) => rows.length > 0),
    }];
  });

  const drawn = new Set(sections.flatMap((s) => s.groups.flat()).flatMap((row) => (row.kind === "derived" ? [row.key] : [])));
  const left = derivedRows(ALWAYS_SHOWN.filter((key) => !drawn.has(key)));
  if (left.length > 0) sections.find((section) => section.key === "employment")?.groups.push(left);

  // A field the layout does not name yet still shows, at the end of Employment.
  const unplaced = [...fields.values()].map((field): RecordRowSpec => ({ kind: "system", field }));
  if (unplaced.length > 0) (sections.find((section) => section.key === "employment") ?? sections[0])?.groups.push(unplaced);

  return sections.filter((section) => section.groups.length > 0);
};

/** The built-in fields the company does not let be emptied. */
export const requiredSystemFields = (groups: AttributeGroup[]): ReadonlySet<string> =>
  new Set(groups.flatMap((group) => (group.systemFields ?? []).filter((field) => field.required).map((field) => field.fieldId)));
