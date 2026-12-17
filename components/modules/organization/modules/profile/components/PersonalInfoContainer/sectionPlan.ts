import {
  BankIcon,
  BriefcaseIcon,
  FileIcon,
  FirstAidKitIcon,
  KeyIcon,
  MortarboardIcon,
  UserIcon,
  WalletIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { AttributeGroupKey } from "@/models/attribute/systemKeys";
import type { FieldDTO } from "@/models/user/fields";

/** The sections noddo itself keeps about a person, in the order the tab shows them. */
export const RECORD_SECTIONS = [
  "employment",
  "personal",
  "emergency",
  "payroll",
  "bank",
  "qualifications",
  "account",
] as const;
export type RecordSectionKey = (typeof RECORD_SECTIONS)[number];

const ICONS: Record<RecordSectionKey, IconSvgElement> = {
  employment: BriefcaseIcon,
  personal: UserIcon,
  emergency: FirstAidKitIcon,
  payroll: WalletIcon,
  bank: BankIcon,
  qualifications: MortarboardIcon,
  account: KeyIcon,
};

/** A section a company made itself: no icon was picked for it, so it has the plain one. */
const COMPANY_SECTION_ICON = FileIcon;

/**
 * Rows that are neither a field of the catalogue nor an attribute: values noddo works out about the person. `overtime`
 * is the Payroll block — pay schedule and the overtime rows — drawn as one.
 */
export type DerivedRowKey =
  | "workSchedule"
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
  /** The company's own name for its section; a noddo section is named by the screen. */
  name?: string;
  icon: IconSvgElement;
  /** The rows in groups, a thin line between groups. A company's section is one group. */
  groups: RecordRowSpec[][];
};

/**
 * Where every row noddo knows sits, in order: its section, then its group inside it. A built-in field is named by its
 * catalogue id, a seeded attribute by `attr:` and its key, a worked-out value by `derived:`.
 */
const PLACES: [RecordSectionKey, string[][]][] = [
  ["employment", [
    ["attr:EMPLOYEE_ID", "sys:job", "sys:level"],
    ["sys:department", "sys:team", "sys:manager", "sys:office", "sys:legal_entity"],
    ["sys:hire_date", "sys:employment_type", "sys:contract_end", "derived:workSchedule"],
    ["sys:status", "sys:probation_end", "derived:probationStatus", "attr:NOTICE_PERIOD"],
    ["sys:email"],
  ]],
  ["personal", [
    ["sys:first_name", "sys:last_name", "sys:date_of_birth", "sys:preferred_name", "sys:pronouns", "sys:gender"],
    ["attr:PERSONAL_EMAIL", "attr:MOBILE_PHONE", "attr:HOME_ADDRESS"],
    ["attr:NATIONALITY", "attr:WORK_PERMIT", "attr:VISA_EXPIRY"],
    ["attr:T_SHIRT_SIZE", "attr:DIETARY_NEEDS", "attr:HOBBIES"],
  ]],
  ["emergency", [["attr:EMERGENCY_CONTACTS"]]],
  ["payroll", [["derived:overtime", "derived:lastSalaryReview", "attr:TAX_ID"]]],
  ["bank", [["attr:ACCOUNT_HOLDER", "attr:BANK_NAME", "attr:IBAN", "attr:SWIFT_BIC"]]],
  ["qualifications", [["attr:EDUCATION"], ["attr:CERTIFICATES"], ["attr:TRAINING", "attr:YEARS_OF_EXPERIENCE"]]],
  ["account", [["derived:accountStatus", "sys:role", "derived:loginMethod", "sys:two_step", "derived:lastLogin"]]],
];

type Place = { section: RecordSectionKey; group: number; order: number };

const PLACE_OF = new Map<string, Place>(
  PLACES.flatMap(([section, groups]) =>
    groups.flatMap((keys, group) => keys.map((key, order): [string, Place] => [key, { section, group, order }])),
  ),
);

/** A built-in field the list above does not name follows its registry group, so a new one still shows up. */
const REGISTRY_GROUP_SECTION: Record<string, RecordSectionKey> = {
  Account: "account",
  Personal: "personal",
  Employment: "employment",
  Organization: "employment",
};

/** Where a company's own field in one of noddo's groups goes; the public profile is a tab of its own. */
const GROUP_SECTION: Record<AttributeGroupKey, RecordSectionKey | null> = {
  EMPLOYMENT: "employment",
  PERSONAL: "personal",
  PAYROLL: "payroll",
  BANK_DETAILS: "bank",
  QUALIFICATIONS: "qualifications",
  PUBLIC_PROFILE: null,
};

const bySortOrder = <T extends { sortOrder: number }>(items: T[]) => [...items].sort((a, b) => a.sortOrder - b.sortOrder);

/**
 * The tab's sections, in order: Employment · Personal · Emergency contacts · Payroll · Bank details · Qualifications ·
 * Account, then the company's own sections in the company's order. Only what the reader may see is passed in —
 * `derived` holds the worked-out rows the person's record carries for this reader; a section left with no rows is not
 * drawn.
 */
export const planRecordSections = (
  systemFields: FieldDTO[],
  groups: AttributeGroup[],
  derived: DerivedRowKey[] = [],
): RecordSectionSpec[] => {
  const placed = new Map<RecordSectionKey, { place: Place; row: RecordRowSpec }[]>(RECORD_SECTIONS.map((key) => [key, []]));
  /** A section's fields noddo did not seed: the company's, or a registry field added later — a group of their own. */
  const extras = new Map<RecordSectionKey, RecordRowSpec[]>(RECORD_SECTIONS.map((key) => [key, []]));

  const put = (placeKey: string, row: RecordRowSpec): boolean => {
    const place = PLACE_OF.get(placeKey);
    if (!place) return false;
    placed.get(place.section)!.push({ place, row });
    return true;
  };

  for (const field of systemFields) {
    if (!put(field.id, { kind: "system", field })) {
      extras.get(REGISTRY_GROUP_SECTION[field.group ?? ""] ?? "employment")!.push({ kind: "system", field });
    }
  }
  for (const key of derived) put(`derived:${key}`, { kind: "derived", key });

  const companySections: RecordSectionSpec[] = [];
  for (const group of bySortOrder(groups)) {
    const groupSection = group.systemKey ? GROUP_SECTION[group.systemKey] : undefined;
    if (groupSection === null) continue;
    const own: RecordRowSpec[] = [];
    for (const attribute of bySortOrder(group.attributes)) {
      const row: RecordRowSpec = { kind: "attribute", attribute };
      if (attribute.systemKey && put(`attr:${attribute.systemKey}`, row)) continue;
      if (groupSection) extras.get(groupSection)!.push(row);
      else own.push(row);
    }
    if (own.length > 0) {
      companySections.push({ id: group.id, key: null, name: group.name, icon: COMPANY_SECTION_ICON, groups: [own] });
    }
  }

  const noddoSections = RECORD_SECTIONS.map((key): RecordSectionSpec => {
    const rows = placed.get(key)!;
    const count = Math.max(0, ...rows.map((r) => r.place.group + 1));
    const inGroups = Array.from({ length: count }, (_, group) =>
      rows
        .filter((r) => r.place.group === group)
        .sort((a, b) => a.place.order - b.place.order)
        .map((r) => r.row),
    );
    return { id: `section:${key}`, key, icon: ICONS[key], groups: [...inGroups, extras.get(key)!].filter((g) => g.length > 0) };
  }).filter((section) => section.groups.length > 0);

  return [...noddoSections, ...companySections];
};
