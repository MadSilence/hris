import type { RefDTO } from "@/models/user/fields";

export interface OrgChartUser {
  id: string;
  /** Null both with no manager and with one the reader may not see; `managerHidden` tells them apart. */
  managerId: string | null;
  managerHidden: boolean;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  email: string;
  avatarUrl: string | null;
  status: string;
  jobName: string | null;
  department: RefDTO | null;
  teams: RefDTO[];
  office: RefDTO | null;
  legalEntity: RefDTO | null;
  /** An ISO date; null when the reader may not see it. */
  startDate: string | null;
  /** The server's answer for this person: the reader may change their manager. */
  canChangeManager: boolean;
}
