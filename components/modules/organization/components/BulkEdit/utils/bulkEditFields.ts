import { isReadCompanyWide, isReferenceField, type FieldDTO, type ReferenceValueSource } from "@/models/user/fields";
import { AttributeType } from "@/models/attribute";
import type { ResourceCode } from "@/models/access";
import type { BulkOperation } from "@/models/bulkEdit";
import { EMPLOYMENT_TYPES } from "@/models/user/employmentType";
import type { useTranslations } from "next-intl";

type OrganizationT = ReturnType<typeof useTranslations<"organization">>;
type CommonT = ReturnType<typeof useTranslations<"common">>;

export type EditFieldKind = "status" | "association" | "role" | "attr" | "systemScalar";
export type EditValueSource = "status" | "attribute" | ReferenceValueSource;

export type EditOption = { id: string; label: string };

export type EditField = {
  key: string;
  label: string;
  kind: EditFieldKind;
  operations: BulkOperation[];
  valueSource: EditValueSource;
  attrType?: AttributeType;
  options?: EditOption[];
};

/**
 * Reference catalogues that bulk edit can actually write — `BulkEditService.ASSIGNABLE` knows
 * department, office, legal entity and job. Team, calendar, manager and role are references too,
 * but there is no bulk write path for them, so they are not offered here.
 * The labels come from the field catalogue; only this permission mapping stays local.
 */
const BULK_ASSIGNABLE_SOURCES: Partial<Record<ReferenceValueSource, ResourceCode>> = {
  departments: "ORG.DEPARTMENT",
  offices: "ORG.OFFICE",
  legalEntities: "ORG.LEGAL_ENTITY",
  jobs: "JOBS.TITLE",
};

/** Several values in one: there is no one value to give to many, so they can only be cleared. */
const CLEAR_ONLY: ReadonlySet<AttributeType> = new Set([AttributeType.MONEY, AttributeType.ADDRESS, AttributeType.OBJECT]);

export function buildEditableFields(
  fields: FieldDTO[] | undefined,
  canEdit: (resource: ResourceCode) => boolean,
  canManage: (resource: ResourceCode) => boolean,
  t: OrganizationT,
  tCommon: CommonT,
  canView: (resource: ResourceCode) => boolean = () => true,
): EditField[] {
  const out: EditField[] = [];

  // Active or inactive is MANAGE's, on one profile and over many.
  if (canManage("PEOPLE.PROFILE")) {
    out.push({ key: "sys:status", label: t("bulkEdit.fields.status"), kind: "status", operations: ["SET"], valueSource: "status" });
  }

  if (canEdit("PEOPLE.PROFILE")) {
    const mayEdit = (id: string) => (fields ?? []).some((f) => f.id === id && f.level === "EDIT");
    // Scalar employment/lifecycle system fields (rendered by attrType in the modal's ValueEditor). No last working
    // day: it starts a person's leaving, which is set up for one person at a time.
    const dateOps: BulkOperation[] = ["SET", "CLEAR"];
    // Everybody has these two, so a value can be given and not taken away.
    const always: BulkOperation[] = ["SET"];
    if (mayEdit("sys:hire_date")) out.push({ key: "sys:hire_date", label: t("bulkEdit.fields.hireDate"), kind: "systemScalar", operations: always, valueSource: "attribute", attrType: AttributeType.DATE });
    if (mayEdit("sys:probation_end")) out.push({ key: "sys:probation_end", label: t("bulkEdit.fields.probationEnd"), kind: "systemScalar", operations: dateOps, valueSource: "attribute", attrType: AttributeType.DATE });
    if (mayEdit("sys:contract_end")) out.push({ key: "sys:contract_end", label: t("bulkEdit.fields.contractEnd"), kind: "systemScalar", operations: dateOps, valueSource: "attribute", attrType: AttributeType.DATE });
    if (mayEdit("sys:employment_type")) out.push({
      key: "sys:employment_type",
      label: t("bulkEdit.fields.employmentType"),
      kind: "systemScalar",
      operations: always,
      valueSource: "attribute",
      attrType: AttributeType.SELECT,
      options: EMPLOYMENT_TYPES.map((type) => ({ id: type.id, label: tCommon(type.labelKey) })),
    });
  }

  for (const f of fields ?? []) {
    if (!isReferenceField(f)) continue;

    const source = f.valueSource as ReferenceValueSource;
    const resource = BULK_ASSIGNABLE_SOURCES[source];
    // A department also takes the right over the people themselves.
    if (!resource || !(canEdit(resource) || (source === "departments" && canEdit("PEOPLE.PROFILE")))) continue;
    // The value is picked from the departments, which a right over people alone does not open.
    if (source === "departments" && !canView("ORG.DEPARTMENT")) continue;

    out.push({
      key: f.id,
      label: f.label ?? f.key,
      kind: "association",
      operations: ["SET"],
      valueSource: source,
    });
  }

  // The roles to pick from are read with the right to see them.
  if (canManage("PEOPLE.PROFILE") && canView("ROLES.ROLE")) {
    out.push({ key: "sys:role", label: t("bulkEdit.fields.role"), kind: "role", operations: ["ADD", "REMOVE"], valueSource: "roles" });
  }

  // A time off policy is held, not set: Add starts it today, Remove ends it today. Sensitive, so the
  // field's own EDIT grant is asked for as well as the right to manage policies — the server asks both.
  const policy = fields?.find((f) => f.id === "sys:policy");
  if (policy && policy.level === "EDIT" && canEdit("PEOPLE.TIME_OFF_POLICIES")) {
    out.push({
      key: "sys:policy",
      label: policy.label ?? t("bulkEdit.fields.timeOffPolicies"),
      kind: "association",
      operations: ["ADD", "REMOVE"],
      valueSource: "policies",
    });
  }

  for (const f of fields ?? []) {
    // System fields are handled above; references included.
    if (f.isSystem || f.level !== "EDIT" || f.type === "PERSON" || f.type === "DOCUMENT") continue;
    if (!isReadCompanyWide(f)) continue;
    out.push({
      key: f.id,
      label: f.label ?? f.key,
      kind: "attr",
      operations: CLEAR_ONLY.has(f.type) ? ["CLEAR"] : ["SET", "CLEAR"],
      valueSource: "attribute",
      attrType: f.type,
      options: (f.options ?? []).map((o) => ({ id: o.id, label: o.value })),
    });
  }

  return out;
}
