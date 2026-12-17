/** How long a work email may run on the business card before its middle gives way. */
export const EMAIL_FITS = 30;

/**
 * An email cut in the middle of its name, the domain kept whole — "alexandra-marie.fitz…@acme.com" — so both the person
 * and the company stay readable. Short enough already, or without an "@", it comes back as it was.
 */
export function shortenEmailMiddle(email: string, max: number = EMAIL_FITS): string {
  if (email.length <= max) return email;
  const at = email.lastIndexOf("@");
  if (at <= 0) return email;
  const domain = email.slice(at);
  const keep = max - domain.length - 1;
  if (keep < 1) return email;
  return `${email.slice(0, keep)}…${domain}`;
}
