import type { AutomationCatalog, AutomationDefinition, StepSpec } from "@/models/automations";
import type { FieldDTO } from "@/models/user/fields";

/** An automation catalogue as `GET /automations/catalog` sends it, with a little of everything. */
export const automationCatalogFixture = (): AutomationCatalog => ({
  triggers: ["PERSON_HIRED", "TERMINATION_SCHEDULED", "LAST_WORKING_DAY_ARRIVES", "DATE_OFFSET", "JOINS_SEGMENT", "FIELD_CHANGED", "EVENT", "SCHEDULE"],
  dateFields: [
    { value: "HIRE_DATE", label: null },
    { value: "PROBATION_END", label: null },
    { value: "CONTRACT_END", label: null },
    { value: "LAST_WORKING_DAY", label: null },
    { value: "DATE_OF_BIRTH", label: null },
  ],
  dateAttributes: [{ value: "a-visa", label: "Visa expires" }],
  changeableFields: [
    { value: "office", label: null },
    { value: "department", label: null },
    { value: "manager", label: null },
    { value: "status", label: null },
    { value: "attr:a-contact", label: "Emergency contact" },
  ],
  watchedFields: [
    { key: "hireDate", kind: "DATE" },
    { key: "probationEnd", kind: "DATE" },
    { key: "contractEnd", kind: "DATE" },
    { key: "firstName", kind: "TEXT" },
    { key: "lastName", kind: "TEXT" },
    { key: "email", kind: "TEXT" },
    { key: "manager", kind: "REFERENCE" },
    { key: "job", kind: "REFERENCE" },
    { key: "department", kind: "REFERENCE" },
    { key: "office", kind: "REFERENCE" },
    { key: "legalEntity", kind: "REFERENCE" },
    { key: "team", kind: "REFERENCE" },
    { key: "status", kind: "TEXT" },
  ],
  fillableFields: ["sys:hire_date", "sys:probation_end", "sys:contract_end", "sys:termination_date", "sys:manager", "sys:job",
    "sys:office", "sys:legal_entity", "sys:department", "sys:date_of_birth"],
  actions: ["CREATE_TASK", "REQUEST_APPROVAL", "START_REVIEW", "SIGN_DOCUMENT", "SEND_SURVEY", "NOTIFY", "SEND_EMAIL", "ASSIGN",
    "UNASSIGN", "GRANT_TIME_OFF_POLICY", "WAIT_UNTIL", "SPLIT"],
  assignableTypes: ["ROLE", "TEAM", "DEPARTMENT", "OFFICE", "TIME_OFF_POLICY"],
  placeholders: ["firstName", "lastName", "fullName", "startDate", "lastWorkingDay", "managerName", "companyName", "jobTitle",
    "office", "department"],
  recipientKinds: ["PERSON", "MANAGER", "MANAGERS_MANAGER", "DEPARTMENT_HEAD", "ONBOARDING_MANAGER", "ROLE", "USER"],
  roles: [
    { id: "r-mkt", name: "Marketing lead" },
    { id: "r-hr", name: "Admin" },
  ],
  defaultLateWindowDays: 30,
  events: [
    ...(["TIME_OFF_REQUESTED", "TIME_OFF_APPROVED", "TIME_OFF_REJECTED", "TIME_OFF_CANCELLED"] as const).map((value) => ({
      value,
      family: "TIME_OFF" as const,
      fields: [
        { name: "days", type: "NUMBER" },
        { name: "leaveType", type: "TEXT" },
      ],
      placeholders: ["leaveType", "leaveStart", "leaveEnd", "leaveDays"],
      countsFromLeave: true,
      recipientKinds: ["APPROVER" as const],
    })),
    {
      value: "PROCESS_COMPLETED",
      family: "PROCESS",
      fields: [
        { name: "daysToComplete", type: "NUMBER" },
        { name: "processType", type: "ONBOARDING,OFFBOARDING" },
      ],
      placeholders: ["processName", "processType"],
      countsFromLeave: false,
      recipientKinds: [],
    },
  ],
  processTemplates: [{ value: "t-eng", label: "Engineering onboarding" }],
  reviewForms: [{ value: "f-prob", label: "Probation review" }],
});

/** The People table's field catalogue, as `GET /users/fields` answers a company admin. */
export const userFieldsFixture = (): FieldDTO[] => [
  {
    id: "sys:office",
    key: "office",
    label: "Office",
    type: "REFERENCE",
    isSystem: true,
    level: "EDIT",
    viewScopes: ["COMPANY"],
    valueSource: "offices",
    cardinality: "ONE",
  } as FieldDTO,
  {
    id: "sys:hire_date",
    key: "hire_date",
    label: "Hire date",
    type: "DATE",
    isSystem: true,
    level: "EDIT",
    viewScopes: ["COMPANY"],
  } as FieldDTO,
  {
    id: "attr:TEXT",
    key: "text",
    label: "Shirt size",
    type: "TEXT",
    isSystem: false,
    level: "EDIT",
    viewScopes: ["COMPANY"],
  } as FieldDTO,
  {
    id: "attr:NUMBER",
    key: "number",
    label: "Dependants",
    type: "NUMBER",
    isSystem: false,
    level: "EDIT",
    viewScopes: ["COMPANY"],
  } as FieldDTO,
];

export const definitionFixture = (patch: Partial<AutomationDefinition> = {}): AutomationDefinition => ({
  trigger: { type: "PERSON_HIRED" },
  conditions: { filters: [], excludeUserIds: [] },
  steps: [],
  latePolicy: "RUN_LATE",
  lateWindowDays: null,
  ...patch,
});

export const stepFixture = (patch: Partial<StepSpec> & Pick<StepSpec, "type">): StepSpec => ({ id: "s1", ...patch });
