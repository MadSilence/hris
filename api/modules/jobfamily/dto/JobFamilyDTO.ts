import { JobDTO } from "@/api/modules/jobfamily/dto";

export type JobFamilyDTO = {
  id: string;
  name: string;
  description: string | null;
  archived: boolean;
  archivedAt?: string | null;
  archivedByName?: string | null;

  jobs: JobDTO[];
  /** Sum over the family's jobs — what the archive/delete dialogs warn about. */
  assignedUsersCount: number;

  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  /** Sent back by the edit form; the backend refuses a save over a newer row (E00409). */
  version?: number;
};
