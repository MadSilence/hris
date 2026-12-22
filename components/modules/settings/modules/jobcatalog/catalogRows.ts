import type { Job, JobFamily, JobLevel } from "@/models/job";

export const JOB_CATALOG_HREF = "/settings/general/job-catalog";

/** One row of the matrix: the positions of one name in a family. */
export type RoleRow = {
  /** The first position's: any of them leads to the role. */
  id: string;
  name: string;
  people: number;
  /** How many people are on each level the role is open at. */
  byLevel: ReadonlyMap<string, number>;
};

export type FamilyRows = { family: JobFamily; roles: RoleRow[]; people: number };

const inView = (job: Job, archived: boolean) => job.archived === archived;

/**
 * The families and their roles. `archived`: the archived ones instead — an archived family with all of its roles, a
 * live one with the roles that were archived on their own.
 */
export const familyRows = (families: JobFamily[], archived: boolean, query = ""): FamilyRows[] => {
  const words = query.trim().toLowerCase();
  return families.flatMap((family) => {
    if (family.archived && !archived) return [];
    const byName = new Map<string, Job[]>();
    for (const job of family.jobs) {
      const key = job.name.toLowerCase();
      byName.set(key, [...(byName.get(key) ?? []), job]);
    }
    const roles = [...byName.values()].flatMap((jobs): RoleRow[] => {
      const whole = jobs.every((job) => job.archived);
      if (whole !== archived && !(archived && family.archived)) return [];
      const shown = whole ? jobs : jobs.filter((job) => inView(job, false));
      if (words && !shown[0].name.toLowerCase().includes(words)) return [];
      return [{
        id: shown[0].id,
        name: shown[0].name,
        people: shown.reduce((sum, job) => sum + job.assignedUsersCount, 0),
        byLevel: new Map(shown.flatMap((job) => (job.level ? [[job.level.id, job.assignedUsersCount] as const] : []))),
      }];
    });
    const empty = roles.length === 0;
    if (empty && (words !== "" || (archived && !family.archived))) return [];
    return [{ family, roles, people: roles.reduce((sum, role) => sum + role.people, 0) }];
  });
};

/** How many rows the archived view has something to say about. */
export const archivedCount = (families: JobFamily[]): number =>
  familyRows(families, true).reduce((sum, { family, roles }) => sum + (family.archived ? 1 : roles.length), 0);

/** The levels its positions name, for a reader who may not open the ladder itself. */
export const levelsInUse = (families: JobFamily[]): JobLevel[] => {
  const levels = new Map<string, JobLevel>();
  for (const family of families) for (const job of family.jobs) if (job.level) levels.set(job.level.id, job.level);
  return [...levels.values()].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
};
