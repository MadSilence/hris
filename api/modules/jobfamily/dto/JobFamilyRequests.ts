export type CreateJobFamilyRequest = {
  name: string;
};

export type UpdateJobFamilyRequest = {
  id: string;
  name?: string;
  /** The version the form was opened with. */
  version?: number;
};

/** Archive, activate and delete all take nothing but the id. */
export type JobFamilyIdRequest = {
  id: string;
};
