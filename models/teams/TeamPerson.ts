export interface TeamPerson {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  email: string;
  avatarUrl: string | null;
  status: string;
  jobName: string | null;
  departmentName?: string | null;
  teamIds: string[];
}
