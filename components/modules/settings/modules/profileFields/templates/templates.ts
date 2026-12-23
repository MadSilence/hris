import { AttributeType } from "@/models/attribute";
import type { TagColor } from "@/lib/theme/tags";
import type { SectionIconName } from "@/lib/sectionIcons";
import type { Messages } from "@/i18n/messages";

type Words = Messages["settings"]["profileFields"]["templates"];
export type TemplateFieldName = keyof Words["names"];
export type TemplateOptionList = keyof Words["options"];
export type TemplateCategory = "work" | "personal" | "pay" | "legal" | "growth";

export type TemplateField = {
  name: TemplateFieldName;
  type: AttributeType;
  sensitive?: boolean;
  unique?: boolean;
  currency?: string;
  decScale?: number;
  unit?: keyof Words["units"];
  /** A list of the catalogue, or words that are the same in every language: sizes. */
  options?: TemplateOptionList | string[];
  subFields?: { name: TemplateFieldName; type: AttributeType; required?: boolean }[];
};

export type TemplateSection = {
  key: keyof Words["sections"];
  icon: SectionIconName;
  category: TemplateCategory;
  sensitive?: boolean;
  fields: TemplateField[];
};

export type SingleTemplate = TemplateField & {
  category: TemplateCategory;
  /** The section it is offered for. */
  home: "PERSONAL" | "EMPLOYMENT" | "PAYROLL";
};

const { TEXT, LONG_TEXT, NUMBER, MONEY, DATE, SELECT, MULTI_SELECT, CHECKBOX, URL, COUNTRY, LANGUAGE, PERSON, OBJECT } = AttributeType;
const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];
const CHILD: TemplateField["subFields"] = [{ name: "name", type: TEXT, required: true }, { name: "dateOfBirth", type: DATE }];

export const OPTION_COLORS: TagColor[] = ["ocean", "teal", "plum", "bronze", "indigo", "berry"];

export const TEMPLATE_SECTIONS: TemplateSection[] = [
  { key: "equipment", icon: "gear", category: "work", fields: [
    { name: "laptop", type: TEXT }, { name: "serialNumber", type: TEXT, unique: true }, { name: "handedOver", type: DATE }, { name: "returned", type: DATE },
  ] },
  { key: "remoteWork", icon: "home", category: "work", fields: [
    { name: "worksFrom", type: COUNTRY }, { name: "internetAllowance", type: MONEY, currency: "EUR" }, { name: "homeOfficeBudget", type: MONEY, currency: "EUR" },
  ] },
  { key: "companyCar", icon: "car", category: "work", fields: [
    { name: "car", type: TEXT }, { name: "plateNumber", type: TEXT, unique: true }, { name: "fuelCard", type: CHECKBOX }, { name: "handedOver", type: DATE },
  ] },
  { key: "visa", icon: "globe", category: "legal", sensitive: true, fields: [
    { name: "workPermit", type: TEXT }, { name: "visaType", type: TEXT }, { name: "validUntil", type: DATE }, { name: "document", type: URL },
  ] },
  { key: "contract", icon: "contract", category: "legal", fields: [
    { name: "contractType", type: SELECT, options: "contractType" }, { name: "signedOn", type: DATE }, { name: "endsOn", type: DATE },
    { name: "noticePeriod", type: NUMBER, unit: "days" },
  ] },
  { key: "tax", icon: "shield", category: "legal", sensitive: true, fields: [
    { name: "taxId", type: TEXT, unique: true }, { name: "taxClass", type: TEXT }, { name: "socialSecurityNumber", type: TEXT, unique: true },
  ] },
  { key: "benefits", icon: "gift", category: "pay", fields: [
    { name: "healthInsurance", type: SELECT, options: "healthInsurance" }, { name: "pensionPlan", type: SELECT, options: "pensionPlan" }, { name: "gymMembership", type: CHECKBOX },
  ] },
  { key: "clothing", icon: "shirt", category: "personal", fields: [
    { name: "tShirtSize", type: SELECT, options: SIZES }, { name: "hoodieSize", type: SELECT, options: SIZES }, { name: "shoeSize", type: NUMBER, decScale: 1 },
  ] },
  { key: "food", icon: "health", category: "personal", fields: [
    { name: "dietaryNeeds", type: MULTI_SELECT, options: "dietaryNeeds" }, { name: "allergies", type: LONG_TEXT },
  ] },
  { key: "family", icon: "people", category: "personal", sensitive: true, fields: [
    { name: "partner", type: TEXT }, { name: "children", type: NUMBER }, { name: "childrensBirthdays", type: OBJECT, subFields: CHILD },
  ] },
  { key: "languages", icon: "language", category: "growth", fields: [
    { name: "language", type: LANGUAGE }, { name: "level", type: SELECT, options: "languageLevel" }, { name: "certificate", type: TEXT },
  ] },
  { key: "training", icon: "cap", category: "growth", fields: [
    { name: "course", type: TEXT }, { name: "completedOn", type: DATE }, { name: "validUntil", type: DATE },
  ] },
];

export const SINGLE_TEMPLATES: SingleTemplate[] = [
  { name: "shoeSize", type: NUMBER, decScale: 1, category: "personal", home: "PERSONAL" },
  { name: "hoodieSize", type: SELECT, options: SIZES, category: "personal", home: "PERSONAL" },
  { name: "allergies", type: LONG_TEXT, category: "personal", home: "PERSONAL" },
  { name: "partnersName", type: TEXT, category: "personal", home: "PERSONAL" },
  { name: "children", type: OBJECT, subFields: CHILD, category: "personal", home: "PERSONAL" },
  { name: "carPlateNumber", type: TEXT, category: "work", home: "PERSONAL" },
  { name: "drivingLicence", type: CHECKBOX, category: "work", home: "PERSONAL" },
  { name: "pensionPlan", type: SELECT, options: "pensionPlan", category: "pay", home: "PAYROLL" },
  { name: "healthInsuranceNumber", type: TEXT, sensitive: true, unique: true, category: "legal", home: "PERSONAL" },
  { name: "homeOfficeBudget", type: MONEY, currency: "EUR", category: "pay", home: "EMPLOYMENT" },
  { name: "worksFrom", type: COUNTRY, category: "work", home: "EMPLOYMENT" },
  { name: "linkedin", type: URL, category: "work", home: "PERSONAL" },
  { name: "github", type: URL, category: "work", home: "PERSONAL" },
  { name: "emergencyDoctor", type: PERSON, category: "personal", home: "PERSONAL" },
];

export const TEMPLATE_CATEGORIES: TemplateCategory[] = ["work", "personal", "pay", "legal", "growth"];
