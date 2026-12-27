/** A profile field a message may use, for the people chosen: `visible` false when the writer may not see it for all of them. */
export type TextFieldCoverage = {
  name: string;
  visible: boolean;
  /** How many of the people have no value, and the first of their names. */
  missingCount: number;
  missing: string[];
};
