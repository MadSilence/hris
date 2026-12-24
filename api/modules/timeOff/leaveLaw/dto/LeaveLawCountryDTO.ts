import type { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";

/** One ready policy of a country's law. */
export interface LeaveLawPolicyDTO {
  key: string;
  name: string;
  category: LeaveTypeCategory;
  /** What it gives, in one line. */
  line: string;
  paid: boolean;
  /** The law does not ask for it. */
  ownChoice: boolean;
  /** The company has it already. */
  added: boolean;
}

/** A country whose law is ready as policies; `own` when the company is there. */
export interface LeaveLawCountryDTO {
  countryCode: string;
  own: boolean;
  policies: LeaveLawPolicyDTO[];
}
