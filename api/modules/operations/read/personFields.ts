import { NOT_VISIBLE } from "../operation";
import { WITHHELD } from "../healthScope";

/** The leave policies a person has. */
export const POLICY = "sys:policy";

type Row = Record<string, unknown> & { custom?: Record<string, unknown> };
type Ref = { id?: string; name?: string } | null | undefined;

const ref = (value: unknown) => {
  const r = value as Ref;
  return r ? { id: r.id ?? null, name: r.name ?? null } : null;
};
const names = (value: unknown) => (Array.isArray(value) ? value.map((v) => (v as Ref)?.name ?? null) : null);

/** An archived role stays with its person and gives nothing, which its name alone would not say. */
const heldRoles = (value: unknown) =>
  Array.isArray(value)
    ? value.map((v) => ((v as { archived?: boolean }).archived ? `${(v as Ref)?.name} (archived, gives nothing)` : (v as Ref)?.name ?? null))
    : null;

/**
 * Where each system field lives on a person as the API sends them, and how a model reads it: the property that carries
 * it (whose absence means "withheld", `models/user/User.ts`), and the value with names beside ids.
 */
const SYSTEM: Record<string, [property: string, read: (row: Row) => unknown]> = {
  first_name: ["firstName", (r) => r.firstName],
  last_name: ["lastName", (r) => r.lastName],
  email: ["email", (r) => r.email],
  status: ["status", (r) => r.status],
  created_at: ["createdAt", (r) => r.createdAt],
  updated_at: ["updatedAt", (r) => r.updatedAt],
  hire_date: ["hireDate", (r) => r.hireDate],
  employment_type: ["employmentType", (r) => r.employmentType],
  probation_end: ["probationEnd", (r) => r.probationEnd],
  contract_end: ["contractEnd", (r) => r.contractEnd],
  termination_date: ["terminationDate", (r) => r.terminationDate],
  date_of_birth: ["dateOfBirth", (r) => r.dateOfBirth],
  preferred_name: ["preferredName", (r) => r.preferredName],
  pronouns: ["pronouns", (r) => r.pronouns],
  gender: ["gender", (r) => r.gender],
  job: ["jobName", (r) => (r.jobName == null ? null : { id: r.jobId ?? null, name: r.jobName })],
  level: ["level", (r) => ref(r.level)],
  job_level: ["level", (r) => ref(r.level)],
  department: ["department", (r) => ref(r.department)],
  office: ["office", (r) => ref(r.office)],
  legal_entity: ["legalEntity", (r) => ref(r.legalEntity)],
  manager: ["manager", (r) => ref(r.manager)],
  team: ["teams", (r) => names(r.teams)],
  role: ["roles", (r) => heldRoles(r.roles)],
  calendar: ["calendars", (r) => names(r.calendars)],
  policy: ["policies", (r) => names(r.policies)],
  two_step: ["twoStep", (r) => r.twoStep],
};

/**
 * Whether the reader may see a field on this person. `yes` and `withheld` come from the person's own `fieldAccess`
 * (`get_person`) or from a column the reader sees across the company; `unknown` is a column seen only in some scopes,
 * read in a list that does not say which.
 */
export type Sight = "yes" | "withheld" | "unknown";

/**
 * One field of a person by its id (`sys:department`, `attr:<uuid>`), as `list_people_fields` names it. An empty value is
 * null; a field the reader may not see is {@link NOT_VISIBLE}. The API leaves out an empty value as it leaves out a
 * withheld one, so a missing value is empty only where the reader is known to see the field. A leave policy is named only
 * where `leaveWithheld` (from `leaveNameWithheld`) says its name tells nothing about health.
 */
export const personField = (
  row: Row,
  fieldId: string,
  sight: Sight = "unknown",
  leaveWithheld: (name: string) => boolean = () => true,
): unknown => {
  if (sight === "withheld") return NOT_VISIBLE;
  const missing = sight === "yes" ? null : NOT_VISIBLE;
  let value: unknown;
  if (fieldId.startsWith("sys:")) {
    const system = SYSTEM[fieldId.slice(4)];
    if (!system) return NOT_VISIBLE;
    if (!(system[0] in row)) return missing;
    value = system[1](row);
    if (fieldId === POLICY && Array.isArray(value)) {
      value = value.map((name) => (typeof name === "string" && leaveWithheld(name) ? WITHHELD : name));
    }
  } else {
    const custom = row.custom ?? {};
    if (!(fieldId in custom)) return missing;
    value = custom[fieldId];
  }
  return value ?? null;
};
