/** An earlier employment of a person, as it stood when it ended. Names are as they were then. */
export type Employment = {
  id: string;
  startedOn: string | null;
  endedOn: string | null;
  employmentType: string | null;
  /** Empty for a reader who may not see the person's termination date. */
  terminationReason: string | null;
  terminationNote: string | null;
  rehireEligible: boolean | null;
  terminationRegrettable: boolean | null;
  jobName: string | null;
  levelName: string | null;
  legalEntityName: string | null;
  officeName: string | null;
  departmentName: string | null;
  teamNames: string[];
  managerName: string | null;
  archivedAt: string;
};

/** The new employment a re-hire starts. Only the start date is required; null is "not set". */
export type RehirePayload = {
  startDate: string;
  probationEnd: string | null;
  employmentType: string | null;
  legalEntityId: string | null;
  jobId: string | null;
  departmentId: string | null;
  teamId: string | null;
  officeId: string | null;
  managerId: string | null;
};
