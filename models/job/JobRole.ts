type Face = { id: string; name: string; avatarUrl: string | null };

/** One position of a role: the role at one level, or without one. */
export type JobRolePosition = {
  id: string;
  levelId: string | null;
  levelName: string | null;
  archived: boolean;
  people: number;
  version: number;
  /** The first people on it whose position the reader may see. */
  faces: Face[];
};

/** Every position of one name in one family. Any position's id leads to it. */
export type JobRole = {
  id: string;
  name: string;
  familyId: string | null;
  familyName: string | null;
  archived: boolean;
  /** Set once every position is archived: the last of them to go. */
  archivedAt?: string | null;
  archivedByName?: string | null;
  people: number;
  /** Lowest level first, the one without a level before them. */
  positions: JobRolePosition[];
};
