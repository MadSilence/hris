import type { PeopleImportDTO, PeopleImportKind } from "@/api/modules/peopleImport/dto";

/** What the start page calls each kind of file: catalogue keys of the `peopleImport` namespace. */
export const IMPORT_KINDS = {
  ORG_STRUCTURE: { titleKey: "kinds.orgStructure.title", aboutKey: "kinds.orgStructure.about" },
  PEOPLE_CREATE: { titleKey: "kinds.peopleCreate.title", aboutKey: "kinds.peopleCreate.about" },
  LEAVE_BALANCES: { titleKey: "kinds.leaveBalances.title", aboutKey: "kinds.leaveBalances.about" },
  PAST_LEAVES: { titleKey: "kinds.pastLeaves.title", aboutKey: "kinds.pastLeaves.about" },
} as const satisfies Record<PeopleImportKind, { titleKey: string; aboutKey: string }>;

/** Move-in order: each file may name what the ones before it bring. */
export const KIND_ORDER: PeopleImportKind[] = ["ORG_STRUCTURE", "PEOPLE_CREATE", "LEAVE_BALANCES", "PAST_LEAVES"];

/** The people first: they are what the reader looks for. */
export const FOUND_ORDER: PeopleImportKind[] = ["PEOPLE_CREATE", "ORG_STRUCTURE", "LEAVE_BALANCES", "PAST_LEAVES"];

export const inFoundOrder = (files: PeopleImportDTO[]): PeopleImportDTO[] =>
  [...files].sort((a, b) => FOUND_ORDER.indexOf(a.kind) - FOUND_ORDER.indexOf(b.kind));

export const isOver = (file: PeopleImportDTO): boolean =>
  file.status === "COMPLETED" || file.status === "COMPLETED_WITH_FAILURES" || file.status === "FAILED";

/** A required field with no column: nothing in the file can be checked until it has one. */
export const needsMatching = (file: PeopleImportDTO): boolean => {
  const used = new Set(Object.values(file.mapping));
  return file.fields.some((field) => field.required && !used.has(field.id));
};

/** Kinds of leave whose policy nobody has chosen yet; their rows stay refused until somebody does. */
export const openPolicies = (file: PeopleImportDTO) => (file.summary.policies ?? []).filter((need) => need.choice === null);
