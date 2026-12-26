export interface TeamPerson {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  email: string;
  avatarUrl: string | null;
  /** Null for a reader who may not see it; everybody in the list is active then. */
  status: string | null;
  jobName: string | null;
  departmentName?: string | null;
  teamIds: string[];
}
