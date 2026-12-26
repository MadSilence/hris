import type { PatchUserClearable, PatchUserPayload } from "./clients/hrisApiUsersClient";

/** A profile's edits: `undefined` leaves a field alone, `null` clears it. */
export type ProfilePatch = {
  /** The person's version when editing started — a colleague's save in between is refused (E00409). */
  version?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  hireDate?: string;
  /** `null` = clear. */
  probationEnd?: string | null;
  /** A status picked by hand; `IN_PROGRESS` gives it back to the end date. */
  probationStatus?: string;
  /** `null` = clear. */
  dateOfBirth?: string | null;
  /** `""` clears it. */
  preferredName?: string;
  /** SHE / HE / THEY; `""` clears it. */
  pronouns?: string;
  /** A code of `GENDERS`; `""` clears it ("not stated"). */
  gender?: string;
  /** `undefined` = untouched, `null` = clear: a fixed-term contract made open-ended. */
  contractEnd?: string | null;
  /** `undefined` = untouched, `null` = clear. Same convention for every association below. */
  managerId?: string | null;
  jobId?: string | null;
  officeId?: string | null;
  legalEntityId?: string | null;
  /** Required: set, never cleared. */
  departmentId?: string;
  /** Every team the person is in afterwards. */
  teamIds?: string[];
  employmentType?: string;
  /** Custom attribute values by attribute id; `null` clears one. */
  attributes?: Record<string, unknown>;
};

/** A null cannot say "clear" in a partial patch, so a cleared reference or date is named in `clear` instead. */
export const toPatchPayload = ({
  managerId, jobId, officeId, legalEntityId, contractEnd, probationEnd, dateOfBirth, attributes, ...fields
}: ProfilePatch): PatchUserPayload => {
  const payload: PatchUserPayload = { ...fields };
  const clear: PatchUserClearable[] = [];
  const clearable = { managerId, jobId, officeId, legalEntityId, contractEnd, probationEnd, dateOfBirth };
  for (const [name, value] of Object.entries(clearable) as [PatchUserClearable, string | null | undefined][]) {
    if (value === undefined) continue;
    if (value === null) clear.push(name);
    else payload[name] = value;
  }
  if (clear.length > 0) payload.clear = clear;
  if (attributes && Object.keys(attributes).length > 0) payload.attributes = attributes;
  return payload;
};
