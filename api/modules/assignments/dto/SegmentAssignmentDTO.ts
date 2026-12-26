export type AssignmentJobStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export type AssignmentJobFailed = {
  userId: string;
  email: string;
  recordId?: string | null;
  errorDetail?: string | null;
};

export type AssignmentJobStatusDTO = {
  jobId: string;
  status: AssignmentJobStatus;
  summary: { total: number; created: number; skipped: number; failed: number };
  failed: AssignmentJobFailed[];
  errorDetail?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
};

export const isTerminalJobStatus = (s: AssignmentJobStatus): boolean =>
  s === "COMPLETED" || s === "FAILED";
