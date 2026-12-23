/** Somebody who gets a role on a later day. */
export type RoleStart = {
  userId: string;
  name: string;
  avatarUrl: string | null;
  jobName: string | null;
  from: string;
  /** The last day it is theirs; null when it has no end. */
  until: string | null;
  /** Server-answered: the reader may move or cancel it, as they might give the role. */
  mayChange: boolean;
};
