import type { TextFieldCoverage } from "@/models/textFields";
import { tokenNames } from "@/components/modules/automations/settings/tokens";

/** The fields a message to a person may use, in the order the list shows them. */
export const TEXT_FIELDS = [
  "firstName",
  "lastName",
  "fullName",
  "jobTitle",
  "department",
  "office",
  "startDate",
  "managerName",
  "companyName",
] as const;
export type TextFieldName = (typeof TEXT_FIELDS)[number];

export const isTextField = (name: string): name is TextFieldName => (TEXT_FIELDS as readonly string[]).includes(name);

/** Nobody is chosen yet: only what every person has. */
const SURE: TextFieldName[] = ["firstName", "lastName", "fullName", "companyName"];

/** What stands in the way of a field for the people chosen. */
export type FieldProblem = { name: string; hidden: boolean; names: string[]; count: number };

const problemOf = (f: TextFieldCoverage): FieldProblem | null =>
  !f.visible
    ? { name: f.name, hidden: true, names: [], count: 0 }
    : f.missingCount > 0
      ? { name: f.name, hidden: false, names: f.missing, count: f.missingCount }
      : null;

/** The fields to offer: every person chosen has them. `null`: nobody is chosen yet. */
export const offeredFields = (coverage: TextFieldCoverage[] | null): string[] =>
  coverage === null
    ? SURE
    : TEXT_FIELDS.filter((name) => {
        const f = coverage.find((c) => c.name === name);
        return f !== undefined && problemOf(f) === null;
      });

/** The tokens already in the text that would leave a hole for somebody, in the order they stand. */
export const brokenFields = (text: string, coverage: TextFieldCoverage[] | null | undefined): FieldProblem[] =>
  tokenNames(text).flatMap((name) => {
    const f = coverage?.find((c) => c.name === name);
    const problem = f ? problemOf(f) : null;
    return problem ? [problem] : [];
  });

/** The fields somebody chosen does not have — named when they are typed for, never offered. */
export const missingFields = (coverage: TextFieldCoverage[] | null): FieldProblem[] =>
  (coverage ?? []).flatMap((f) => {
    const problem = problemOf(f);
    return problem && !problem.hidden ? [problem] : [];
  });
