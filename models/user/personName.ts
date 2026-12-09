/**
 * How a person is named. Two names, never mixed:
 * - the display name — what people call them: the preferred name if they set one, else the first name, then the
 *   last name. Everywhere people are listed or mentioned.
 * - the legal name — first name and last name as in documents and payroll. Documents and signing, salary and pay
 *   periods, and the name fields themselves.
 */
export interface NameParts {
  firstName?: string | null;
  lastName?: string | null;
  preferredName?: string | null;
}

const clean = (s?: string | null) => (s ?? "").trim();

/** What the person goes by in place of their first name: the preferred name, else the first name. */
export const givenName = (p: NameParts): string => clean(p.preferredName) || clean(p.firstName);

/** "Kate Wilson" for Katarzyna Wilson who goes by Kate; "" when there is no name at all. */
export const displayName = (p: NameParts): string =>
  [givenName(p), clean(p.lastName)].filter(Boolean).join(" ");

/** "Katarzyna Wilson": first and last name as written in documents and payroll. */
export const legalName = (p: NameParts): string =>
  [clean(p.firstName), clean(p.lastName)].filter(Boolean).join(" ");
