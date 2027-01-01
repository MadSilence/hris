export type CreateJobFamilyRequest = {
  name: string;
};

export type UpdateJobFamilyRequest = {
  id: string;
  name?: string;
  /** The version the form was opened with. */
  version?: number;
};
