import {
  Briefcase01Icon, Building03Icon, Building05Icon, Calendar03Icon, Call02Icon, CheckListIcon, CheckmarkSquare02Icon,
  CircleArrowDown01Icon, Clock01Icon, DollarCircleIcon, File02Icon, Globe02Icon, HashtagIcon, HierarchySquare02Icon, Layers01Icon, Link01Icon,
  Location01Icon, Mail01Icon, Money03Icon, Sun03Icon, TextAlignLeftIcon, TextFontIcon, TimeZoneIcon, TranslateIcon, User03Icon,
  UserGroupIcon, UserShield01Icon,
} from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@/components/desact/icon";
import { attributeTypeLabelKey } from "@/components/modules/settings/modules/attributes/utils/attributeTypeUtils";
import { AttributeType } from "@/models/attribute";
import { EMPLOYMENT_TYPES } from "@/models/user/employmentType";
import { GENDERS, GENDER_KEYS } from "@/models/user/gender";
import { PRONOUNS, PRONOUN_KEYS } from "@/models/user/pronouns";
import type { TagColor } from "@/lib/theme/tags";
import type { DraftField } from "./draft";

export const TYPE_ICONS: Record<AttributeType, IconSvgElement> = {
  [AttributeType.TEXT]: TextFontIcon,
  [AttributeType.LONG_TEXT]: TextAlignLeftIcon,
  [AttributeType.NUMBER]: HashtagIcon,
  [AttributeType.MONEY]: Money03Icon,
  [AttributeType.DATE]: Calendar03Icon,
  [AttributeType.SELECT]: CircleArrowDown01Icon,
  [AttributeType.MULTI_SELECT]: CheckListIcon,
  [AttributeType.CHECKBOX]: CheckmarkSquare02Icon,
  [AttributeType.EMAIL]: Mail01Icon,
  [AttributeType.PHONE]: Call02Icon,
  [AttributeType.URL]: Link01Icon,
  [AttributeType.ADDRESS]: Location01Icon,
  [AttributeType.COUNTRY]: Globe02Icon,
  [AttributeType.LANGUAGE]: TranslateIcon,
  [AttributeType.TIMEZONE]: TimeZoneIcon,
  [AttributeType.CURRENCY]: DollarCircleIcon,
  [AttributeType.PERSON]: User03Icon,
  [AttributeType.DOCUMENT]: File02Icon,
  [AttributeType.OBJECT]: Layers01Icon,
  [AttributeType.REFERENCE]: Link01Icon,
};

/** Every kind a company can add, in the order of the grid. */
export const FIELD_TYPES: AttributeType[] = [
  AttributeType.TEXT, AttributeType.LONG_TEXT, AttributeType.NUMBER,
  AttributeType.MONEY, AttributeType.DATE, AttributeType.SELECT,
  AttributeType.MULTI_SELECT, AttributeType.CHECKBOX, AttributeType.EMAIL,
  AttributeType.PHONE, AttributeType.URL, AttributeType.ADDRESS,
  AttributeType.COUNTRY, AttributeType.LANGUAGE, AttributeType.TIMEZONE,
  AttributeType.CURRENCY, AttributeType.PERSON, AttributeType.DOCUMENT,
  AttributeType.OBJECT,
];

type NameKey =
  | "workEmail" | "startDate" | "employmentType" | "probationEnd" | "contractEnd" | "job" | "level" | "department" | "team"
  | "manager" | "office" | "legalEntity" | "workSchedule" | "holidayCalendar" | "timeOffPolicies" | "firstName" | "lastName"
  | "preferredName" | "probationStatus" | "teamLead" | "pronouns" | "gender" | "dateOfBirth" | "status" | "roles" | "twoStep";
type SourceKey =
  | "jobCatalog" | "job" | "departments" | "teams" | "offices" | "legalEntities" | "attendance" | "calendars" | "timeOff"
  | "roles" | "dateNoYear" | "person" | "probationEnd";

type BuiltIn = {
  name: NameKey;
  type?: AttributeType;
  /** Where its values come from, when the kind does not say it. */
  source?: SourceKey;
  icon?: IconSvgElement;
  choices?: "employmentType" | "pronouns" | "gender" | "status";
  sensitive?: boolean;
};

const BUILT_IN: Record<string, BuiltIn> = {
  "sys:email": { name: "workEmail", type: AttributeType.EMAIL },
  "sys:hire_date": { name: "startDate", type: AttributeType.DATE },
  "sys:employment_type": { name: "employmentType", choices: "employmentType" },
  "sys:probation_end": { name: "probationEnd", type: AttributeType.DATE },
  "sys:contract_end": { name: "contractEnd", type: AttributeType.DATE },
  "sys:job": { name: "job", source: "jobCatalog", icon: Briefcase01Icon },
  "sys:level": { name: "level", source: "job", icon: Briefcase01Icon },
  "sys:department": { name: "department", source: "departments", icon: HierarchySquare02Icon },
  "sys:team": { name: "team", source: "teams", icon: UserGroupIcon },
  "sys:manager": { name: "manager", type: AttributeType.PERSON },
  "sys:office": { name: "office", source: "offices", icon: Building03Icon },
  "sys:legal_entity": { name: "legalEntity", source: "legalEntities", icon: Building05Icon },
  "derived:work_schedule": { name: "workSchedule", source: "attendance", icon: Clock01Icon },
  "sys:calendar": { name: "holidayCalendar", source: "calendars", icon: Calendar03Icon },
  "sys:policy": { name: "timeOffPolicies", source: "timeOff", icon: Sun03Icon, sensitive: true },
  "sys:first_name": { name: "firstName", type: AttributeType.TEXT },
  "sys:last_name": { name: "lastName", type: AttributeType.TEXT },
  "sys:preferred_name": { name: "preferredName", type: AttributeType.TEXT },
  "sys:pronouns": { name: "pronouns", choices: "pronouns" },
  "sys:gender": { name: "gender", choices: "gender", sensitive: true },
  "sys:date_of_birth": { name: "dateOfBirth", source: "dateNoYear", icon: Calendar03Icon, sensitive: true },
  "sys:status": { name: "status", choices: "status" },
  "sys:role": { name: "roles", source: "roles", icon: UserShield01Icon },
  "sys:two_step": { name: "twoStep", source: "person" },
  "derived:probation_status": { name: "probationStatus", source: "probationEnd", icon: Clock01Icon },
  "derived:team_lead": { name: "teamLead", source: "teams", icon: UserGroupIcon },
};

/** What a profile shows under a field and works out itself, so it has no place of its own in the layout. */
const UNDER_FIELD: Record<string, string> = {
  "sys:probation_end": "derived:probation_status",
  "sys:manager": "derived:team_lead",
};

export type Pill = { label: string; color: TagColor | null };
export type FieldLook = {
  name: string;
  icon: IconSvgElement | null;
  /** What the row says about the kind; empty where the pills say it. */
  text: string;
  pills: Pill[];
  /** Several of the pills can be picked. */
  many: boolean;
  sensitive: boolean;
};

/** How a field reads in the list: its name, its kind, and what there is to choose from. */
export const useFieldLook = () => {
  const t = useTranslations("settings.profileFields");
  const tSettings = useTranslations("settings");
  const tCommon = useTranslations("common");
  const typeName = (type: AttributeType) => tSettings(attributeTypeLabelKey(type));
  const plain = (label: string): Pill => ({ label, color: null });

  const choices = (kind: NonNullable<BuiltIn["choices"]>): Pill[] => {
    switch (kind) {
      case "employmentType": return EMPLOYMENT_TYPES.map((type) => plain(tCommon(type.labelKey)));
      case "gender": return GENDERS.map((one) => plain(tCommon(GENDER_KEYS[one])));
      case "pronouns": return PRONOUNS.map((one) => plain(tCommon(PRONOUN_KEYS[one])));
      case "status": return [t("statuses.joining"), t("statuses.active"), t("statuses.inactive")].map(plain);
    }
  };

  const builtInLook = (id: string): FieldLook => {
    const known = BUILT_IN[id];
    if (!known) return { name: id, icon: TextFontIcon, text: "", pills: [], many: false, sensitive: false };
    return {
      name: t(`builtIn.${known.name}`),
      icon: known.choices ? null : (known.icon ?? (known.type ? TYPE_ICONS[known.type] : null)),
      text: known.source ? t(`sources.${known.source}`) : known.type ? typeName(known.type) : "",
      pills: known.choices ? choices(known.choices) : [],
      many: false,
      sensitive: known.sensitive ?? false,
    };
  };

  const look = (field: DraftField): FieldLook => {
    if (field.type === null) return builtInLook(field.id ?? "");
    const pills = field.options.filter((option) => option.value.trim()).map((option) => ({ label: option.value, color: option.color }));
    const text =
      field.systemKey === "BASED_IN" ? t("sources.basedIn")
      : field.type === AttributeType.OBJECT && field.subFields.some((one) => one.name.trim())
        ? field.subFields.map((one) => one.name.trim()).filter(Boolean).join(" · ")
      : field.type === AttributeType.NUMBER && field.unit.trim()
        ? t("numberIn", { type: typeName(field.type), unit: field.unit.trim() })
      : typeName(field.type);
    return {
      name: field.name,
      icon: TYPE_ICONS[field.type],
      text,
      pills,
      many: field.type === AttributeType.MULTI_SELECT,
      sensitive: field.sensitive,
    };
  };
  const under = (field: DraftField): FieldLook | null => {
    const id = field.id && UNDER_FIELD[field.id];
    return id ? builtInLook(id) : null;
  };
  return { look, under, typeName };
};

const PILL_GAP = 6;
const MORE_WIDTH = 42;
/** About what a pill takes: 13 px letters, its mark and its sides. */
const pillWidth = (label: string) => 34 + label.length * 7;

/** How many pills stand in one line of `width`; the rest are counted in a "+N". */
export const pillsThatFit = (labels: string[], width: number): number => {
  let used = 0;
  for (let index = 0; index < labels.length; index++) {
    used += pillWidth(labels[index]) + (index > 0 ? PILL_GAP : 0);
    const isLast = index === labels.length - 1;
    if (used + (isLast ? 0 : PILL_GAP + MORE_WIDTH) > width) return Math.max(index, 1);
  }
  return labels.length;
};
