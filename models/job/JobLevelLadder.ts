import type { JobLevel } from "./JobLevel";

export type JobLevelLadder = {
  /** Lowest first. */
  levels: JobLevel[];
  /** The company said it uses no levels; false with no levels means nobody has set them up. */
  unused: boolean;
  version: string;
};

export type JobLevelLadderInput = {
  /** The whole ladder, lowest first; a level without an id is new. */
  levels: { id?: string; name: string }[];
  removed: string[];
  /** The version the ladder was opened at. */
  version?: string;
};
