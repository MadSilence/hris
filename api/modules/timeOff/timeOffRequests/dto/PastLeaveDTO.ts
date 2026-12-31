/** Leave taken before the company moved in, as its old tool named it. No policy and no balance knows of it. */
export type PastLeaveDTO = {
  id: string;
  kind: string;
  startDate: string;
  endDate: string;
  /** Null when the old tool's file did not say. */
  days: number | null;
};
