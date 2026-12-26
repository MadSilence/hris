export interface TeamPersonDTO {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  avatarUrl: string | null;
  /** Null for a reader who may not see it; everybody in the list is active then. */
  status: string | null;
  jobName: string | null;
  departmentName?: string | null;
  teamIds: string[];
}
